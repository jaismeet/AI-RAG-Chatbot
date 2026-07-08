from __future__ import annotations

import asyncio
import os
from pathlib import Path

from langchain_core.documents import Document
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

from .config import RagSettings
from .documents import (
    content_digest,
    document_info,
    document_title,
    ensure_data_dirs,
    extract_text,
    file_digest,
    find_duplicate_document,
    iter_data_files,
    pasted_text_path,
    upload_path,
)
from .errors import DuplicateDocumentError, RagNotReadyError
from .formatting import format_context, format_history, source_from_document
from .gemini import create_chain, is_retryable_gemini_error
from .settings import DATA_DIR, SUPPORTED_SUFFIXES, load_environment


class RagEngine:
    def __init__(self) -> None:
        load_environment()
        ensure_data_dirs()

        self.settings = RagSettings.from_env()
        self.indexed_files: set[str] = set()
        self._indexed_hashes: set[str] = set()
        self.chunk_count = 0

        self._ready = bool(os.getenv("GOOGLE_API_KEY"))
        self._vector_store: InMemoryVectorStore | None = None
        self._chain = None

        if self._ready:
            self._build_chain()
            self.load_data_folder()

    @property
    def ready(self) -> bool:
        return self._ready

    def status(self) -> dict:
        return {
            "ready": self.ready,
            "model": self.settings.model_name,
            "fallback_models": self.settings.fallback_models,
            "embedding_model": self.settings.embedding_model,
            "indexed_files": sorted(self.indexed_files),
            "documents": [document_info(source) for source in sorted(self.indexed_files)],
            "chunk_count": self.chunk_count,
            "data_dir": str(DATA_DIR),
        }

    def load_data_folder(self) -> None:
        self._require_ready()
        for path in iter_data_files():
            self.index_file(path)

    def reindex_all(self) -> dict:
        self._require_ready()
        self.indexed_files.clear()
        self._indexed_hashes.clear()
        self.chunk_count = 0
        self._build_chain()
        self.load_data_folder()
        return {"indexed_files": sorted(self.indexed_files), "chunk_count": self.chunk_count}

    def delete_document(self, source: str) -> dict:
        self._require_ready()
        path = Path(source).resolve()
        data_dir = DATA_DIR.resolve()

        if not path.is_relative_to(data_dir):
            raise ValueError("Document must be inside the backend data folder.")
        if str(path) not in self.indexed_files:
            raise FileNotFoundError("Document is not indexed.")
        if not path.is_file():
            raise FileNotFoundError("Document file was not found.")

        path.unlink()

        result = self.reindex_all()
        return {"deleted": str(path), "deleted_files": [str(path)], **result}

    def index_file(self, path: Path) -> int:
        self._require_ready()
        path = path.resolve()
        if not path.exists() or path.suffix.lower() not in SUPPORTED_SUFFIXES:
            return 0
        digest = file_digest(path)
        if digest in self._indexed_hashes:
            return 0

        text = extract_text(path)
        if not text.strip():
            return 0

        chunks = self._split_text(
            text=text,
            metadata={
                "title": document_title(path),
                "source": str(path),
                "filename": path.name,
            },
        )
        self._vector_store.add_documents(chunks)
        self.indexed_files.add(str(path))
        self._indexed_hashes.add(digest)
        self.chunk_count += len(chunks)
        return len(chunks)

    def index_text(self, title: str, text: str) -> dict:
        self._require_ready()
        content = text.encode("utf-8")
        self.validate_new_document("Pasted text", content)

        path = pasted_text_path(title)
        path.write_text(text, encoding="utf-8")
        chunks = self.index_file(path)
        return {"path": str(path), "chunks": chunks}

    def save_and_index_upload(self, filename: str, content: bytes) -> dict:
        self._require_ready()
        self.validate_new_document(filename, content)
        path = upload_path(filename)
        path.write_bytes(content)
        chunks = self.index_file(path)
        return {"path": str(path), "chunks": chunks}

    def validate_new_document(self, filename: str, content: bytes) -> None:
        digest = content_digest(content)
        duplicate = find_duplicate_document(content)
        if duplicate or digest in self._indexed_hashes:
            existing = duplicate.name if duplicate else "an indexed document"
            raise DuplicateDocumentError(f"{filename} is already uploaded as {existing}.")

    async def answer(self, question: str, history: list[dict] | None = None) -> dict:
        self._require_ready()
        question = question.strip()
        if not question:
            raise ValueError("Question is required.")

        docs = []
        if self.chunk_count:
            docs = self._vector_store.similarity_search(question, k=self.settings.top_k)

        context = format_context(docs)
        history_text = format_history(history or [])

        answer, used_model = await self._answer_with_retries(
            question=question,
            context=context or "No documents have been indexed yet.",
            history=history_text or "No previous messages.",
        )

        return {
            "answer": answer,
            "sources": [source_from_document(doc).__dict__ for doc in docs],
            "used_rag": bool(docs),
            "model": used_model,
        }

    async def _answer_with_retries(self, question: str, context: str, history: str) -> tuple[str, str]:
        last_error: Exception | None = None
        payload = {
            "question": question,
            "context": context,
            "history": history,
        }

        for model_index, model_name in enumerate(self.settings.chat_models):
            chain = self._chain if model_index == 0 else create_chain(model_name)
            for attempt in range(2):
                try:
                    answer = await chain.ainvoke(payload)
                    return answer, model_name
                except Exception as exc:
                    last_error = exc
                    if not is_retryable_gemini_error(exc):
                        raise
                    await asyncio.sleep(1.5 * (attempt + 1))

        if last_error:
            raise last_error
        raise RuntimeError("No Gemini chat model was configured.")

    def _build_chain(self) -> None:
        embeddings = GoogleGenerativeAIEmbeddings(model=self.settings.embedding_model)
        self._vector_store = InMemoryVectorStore(embeddings)
        self._chain = create_chain(self.settings.model_name)

    def _require_ready(self) -> None:
        if not self.ready or self._vector_store is None or self._chain is None:
            raise RagNotReadyError(
                "Missing Gemini API key. Add GOOGLE_API_KEY to backend/.env, then restart the backend."
            )

    def _split_text(self, text: str, metadata: dict) -> list[Document]:
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.settings.chunk_size,
            chunk_overlap=self.settings.chunk_overlap,
            separators=["\n\n", "\n", ". ", " ", ""],
        )
        docs = splitter.create_documents([text], metadatas=[metadata])
        for index, doc in enumerate(docs, start=1):
            doc.metadata["chunk"] = index
        return docs
