from __future__ import annotations

import hashlib
import re
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from pypdf import PdfReader

from .settings import DATA_DIR, SUPPORTED_SUFFIXES, USER_DOCS_DIR


def ensure_data_dirs() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    USER_DOCS_DIR.mkdir(parents=True, exist_ok=True)


def iter_data_files() -> list[Path]:
    files = []
    for path in sorted(DATA_DIR.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in SUPPORTED_SUFFIXES:
            continue
        if path.name.lower() == "readme.md":
            continue
        files.append(path)
    return files


def extract_text(path: Path) -> str:
    suffix = path.suffix.lower()
    if suffix == ".pdf":
        reader = PdfReader(str(path))
        return "\n\n".join(page.extract_text() or "" for page in reader.pages)

    return path.read_text(encoding="utf-8", errors="ignore")


def content_digest(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()


def file_digest(path: Path) -> str:
    return content_digest(path.read_bytes())


def find_duplicate_document(content: bytes) -> Path | None:
    digest = content_digest(content)
    for path in iter_data_files():
        if file_digest(path) == digest:
            return path
    return None


def pasted_text_path(title: str) -> Path:
    cleaned_title = sanitize_filename(title or "pasted-note")
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    return USER_DOCS_DIR / f"{timestamp}-{cleaned_title}.md"


def upload_path(filename: str) -> Path:
    return USER_DOCS_DIR / f"{uuid4().hex[:8]}-{sanitize_filename(filename)}"


def sanitize_filename(filename: str) -> str:
    name = Path(filename).name.strip() or "document.md"
    name = re.sub(r"[^A-Za-z0-9._-]+", "-", name)
    name = name.strip(".-")
    return name or "document.md"


def document_title(path: Path) -> str:
    return path.stem.replace("_", " ").replace("-", " ").strip() or path.name


def document_info(source: str) -> dict:
    path = Path(source)
    size_bytes = path.stat().st_size if path.exists() else None

    return {
        "path": source,
        "filename": path.name,
        "title": document_title(path),
        "size_bytes": size_bytes,
        "size_label": format_file_size(size_bytes),
        "suffix": path.suffix.lower(),
    }


def format_file_size(size_bytes: int | None) -> str:
    if size_bytes is None:
        return "Indexed"

    units = ["B", "KB", "MB", "GB"]
    size = float(size_bytes)
    for unit in units:
        if size < 1024 or unit == units[-1]:
            if unit == "B":
                return f"{int(size)} {unit}"
            return f"{size:.1f} {unit}"
        size /= 1024

    return "Indexed"
