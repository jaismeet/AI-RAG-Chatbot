export function normalizeDocuments(status) {
  if (!status) return [];

  if (status.documents?.length) {
    return status.documents.map((document) => ({
      path: document.path,
      filename: document.filename || shortName(document.path),
      kind: kindLabel(document.suffix || document.filename),
      sizeLabel: document.size_label || "Indexed",
    }));
  }

  return (status.indexed_files ?? []).map((path) => ({
    path,
    filename: shortName(path),
    kind: kindLabel(path),
    sizeLabel: "Indexed",
  }));
}

export function shortName(path) {
  return path.split(/[\\/]/).pop() || path;
}

function kindLabel(value = "") {
  const lower = value.toLowerCase();
  if (lower.endsWith(".pdf")) return "PDF document";
  if (lower.endsWith(".md")) return "Markdown";
  if (lower.endsWith(".txt")) return "Text file";
  return "Document";
}
