from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Source:
    title: str
    snippet: str
    source: str
    chunk: int | None = None
