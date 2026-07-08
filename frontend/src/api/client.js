import { readErrorMessage } from "../utils/errors";

export const api = {
  async status() {
    const response = await fetch("/api/health");
    return parseResponse(response);
  },

  async chat(question, history) {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        history: history.slice(-8).map(({ role, content }) => ({ role, content })),
      }),
    });
    return parseResponse(response);
  },

  async upload(files) {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));
    const response = await fetch("/api/documents/upload", {
      method: "POST",
      body: formData,
    });
    return parseResponse(response);
  },

  async paste(title, text) {
    const response = await fetch("/api/documents/text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, text }),
    });
    return parseResponse(response);
  },

  async reindex() {
    const response = await fetch("/api/documents/reindex", {
      method: "POST",
    });
    return parseResponse(response);
  },

  async deleteDocument(path) {
    const response = await fetch("/api/documents", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path }),
    });
    return parseResponse(response);
  },
};

async function parseResponse(response) {
  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    throw new Error(readErrorMessage(data));
  }

  return data;
}
