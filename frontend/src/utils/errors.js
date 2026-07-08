export function errorText(error) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function readErrorMessage(data) {
  const detail = data.detail || data.message;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || String(item)).join(" ");
  }
  return detail || "Request failed.";
}
