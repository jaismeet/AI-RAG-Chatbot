from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class RagSettings:
    model_name: str
    fallback_models: list[str]
    chat_models: list[str]
    embedding_model: str
    top_k: int
    chunk_size: int
    chunk_overlap: int

    @classmethod
    def from_env(cls) -> "RagSettings":
        model_name = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
        fallback_models = parse_model_list(
            os.getenv("GEMINI_FALLBACK_MODELS", "gemini-2.5-flash-lite,gemini-2.0-flash")
        )
        return cls(
            model_name=model_name,
            fallback_models=fallback_models,
            chat_models=list(dict.fromkeys([model_name, *fallback_models])),
            embedding_model=os.getenv("GEMINI_EMBEDDING_MODEL", "models/gemini-embedding-001"),
            top_k=int(os.getenv("RAG_TOP_K", "4")),
            chunk_size=int(os.getenv("RAG_CHUNK_SIZE", "900")),
            chunk_overlap=int(os.getenv("RAG_CHUNK_OVERLAP", "120")),
        )


def parse_model_list(value: str) -> list[str]:
    return [model.strip() for model in value.split(",") if model.strip()]
