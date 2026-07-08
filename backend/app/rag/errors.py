class RagNotReadyError(RuntimeError):
    """Raised when the Gemini API key is missing."""


class DuplicateDocumentError(ValueError):
    """Raised when an uploaded or pasted document already exists."""
