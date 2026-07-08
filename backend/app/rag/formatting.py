from __future__ import annotations

from typing import Iterable

from langchain_core.documents import Document

from .models import Source


def format_context(docs: Iterable[Document]) -> str:
    parts = []
    for index, doc in enumerate(docs, start=1):
        title = doc.metadata.get("title") or doc.metadata.get("filename") or "Source"
        chunk = doc.metadata.get("chunk")
        parts.append(f"[{index}] {title}, chunk {chunk}\n{doc.page_content}")
    return "\n\n---\n\n".join(parts)


def format_history(history: list[dict]) -> str:
    if not history:
        return ""

    lines = []
    for item in history[-8:]:
        role = str(item.get("role", "user")).strip()[:24]
        content = str(item.get("content", "")).strip()
        if content:
            lines.append(f"{role}: {content}")
    return "\n".join(lines)


def source_from_document(doc: Document) -> Source:
    snippet = " ".join(doc.page_content.split())
    if len(snippet) > 360:
        snippet = snippet[:357].rstrip() + "..."

    return Source(
        title=doc.metadata.get("title") or doc.metadata.get("filename") or "Source",
        snippet=snippet,
        source=doc.metadata.get("source", ""),
        chunk=doc.metadata.get("chunk"),
    )
