from __future__ import annotations

import logging
import os
from typing import Literal

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .rag import DuplicateDocumentError, RagEngine, RagNotReadyError, SUPPORTED_SUFFIXES
from .rag.documents import content_digest


logger = logging.getLogger(__name__)
MAX_UPLOAD_BYTES = 50 * 1024 * 1024


def parse_origins() -> list[str]:
    raw = os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    )
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


app = FastAPI(title="Gemini RAG Q&A Chatbot")
rag = RagEngine()

app.add_middleware(
    CORSMiddleware,
    allow_origins=parse_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1)
    history: list[ChatMessage] = Field(default_factory=list)


class TextDocumentRequest(BaseModel):
    title: str = Field(default="Pasted note", max_length=120)
    text: str = Field(..., min_length=1)


class DeleteDocumentRequest(BaseModel):
    path: str = Field(..., min_length=1)


@app.get("/api/health")
def health() -> dict:
    return {"ok": True, **rag.status()}


@app.get("/api/documents")
def documents() -> dict:
    return rag.status()


@app.post("/api/documents/text")
def add_text_document(payload: TextDocumentRequest) -> dict:
    try:
        result = rag.index_text(payload.title, payload.text)
        return {"message": "Document indexed.", **result, **rag.status()}
    except DuplicateDocumentError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except RagNotReadyError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/api/documents/upload")
async def upload_documents(files: list[UploadFile] = File(...)) -> dict:
    try:
        pending_files = []
        batch_digests = set()
        for file in files:
            filename = file.filename or "document"
            suffix = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
            if suffix not in SUPPORTED_SUFFIXES:
                raise HTTPException(
                    status_code=400,
                    detail=f"Unsupported file type for {filename}. Use txt, md, or pdf.",
                )

            content = await file.read()
            if len(content) > MAX_UPLOAD_BYTES:
                raise HTTPException(
                    status_code=413,
                    detail=f"{filename} is larger than the 50 MB upload limit.",
                )

            digest = content_digest(content)
            if digest in batch_digests:
                raise DuplicateDocumentError(f"{filename} was selected more than once.")
            batch_digests.add(digest)
            rag.validate_new_document(filename, content)
            pending_files.append((filename, content))

        results = [
            rag.save_and_index_upload(filename, content)
            for filename, content in pending_files
        ]

        return {"message": "Upload indexed.", "files": results, **rag.status()}
    except DuplicateDocumentError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except RagNotReadyError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/api/documents/reindex")
def reindex_documents() -> dict:
    try:
        result = rag.reindex_all()
        return {"message": "Documents re-indexed.", **result, **rag.status()}
    except RagNotReadyError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.delete("/api/documents")
def delete_document(payload: DeleteDocumentRequest) -> dict:
    try:
        result = rag.delete_document(payload.path)
        return {"message": "Document deleted.", **result, **rag.status()}
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RagNotReadyError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/api/chat")
async def chat(payload: ChatRequest) -> dict:
    try:
        return await rag.answer(
            payload.question,
            history=[message.model_dump() for message in payload.history],
        )
    except RagNotReadyError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Chat request failed")
        raise HTTPException(
            status_code=502,
            detail=f"Gemini/LangChain request failed: {exc}",
        ) from exc
