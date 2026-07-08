import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api/client";
import ChatHeader from "./components/ChatHeader";
import ChatPanel from "./components/ChatPanel";
import Composer from "./components/Composer";
import DeleteDocumentDialog from "./components/DeleteDocumentDialog";
import Sidebar from "./components/Sidebar";
import StatusNotice from "./components/StatusNotice";
import { normalizeDocuments } from "./utils/documents";
import { errorText } from "./utils/errors";
import { nowLabel } from "./utils/time";

function App() {
  const [status, setStatus] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [pasteTitle, setPasteTitle] = useState("Notes");
  const [pasteText, setPasteText] = useState("");
  const [showTextPanel, setShowTextPanel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [reindexing, setReindexing] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const [deletingPath, setDeletingPath] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const scrollRef = useRef(null);
  const sidebarUploadRef = useRef(null);
  const composerUploadRef = useRef(null);

  const documents = useMemo(() => normalizeDocuments(status), [status]);
  const ready = Boolean(status?.ready);

  useEffect(() => {
    refreshStatus();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  async function refreshStatus() {
    setError("");
    try {
      setStatus(await api.status());
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleAsk(event) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || busy) return;

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
      time: nowLabel(),
    };

    setMessages((current) => [...current, userMessage]);
    setQuestion("");
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const result = await api.chat(trimmed, [...messages, userMessage]);
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: result.answer,
          sources: result.sources,
          time: nowLabel(),
        },
      ]);
      await refreshStatus();
    } catch (err) {
      const message = errorText(err);
      setError(message);
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: message,
          time: nowLabel(),
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  async function handleUpload(event) {
    const files = event.target.files;
    if (!files?.length) return;

    setUploading(true);
    setError("");
    setNotice("");

    try {
      const result = await api.upload(files);
      setStatus(result);
      setNotice(`${files.length} file${files.length > 1 ? "s" : ""} indexed.`);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handlePaste(event) {
    event.preventDefault();
    if (!pasteText.trim() || uploading) return;

    setUploading(true);
    setError("");
    setNotice("");

    try {
      const result = await api.paste(pasteTitle, pasteText);
      setStatus(result);
      setPasteText("");
      setShowTextPanel(false);
      setNotice("Text indexed.");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setUploading(false);
    }
  }

  async function handleReindex() {
    if (!ready || reindexing) return;

    setReindexing(true);
    setError("");
    setNotice("");

    try {
      const result = await api.reindex();
      setStatus(result);
      setNotice("All documents re-indexed.");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setReindexing(false);
    }
  }

  function handleDeleteDocument(document) {
    if (deletingPath) return;
    setDocumentToDelete(document);
  }

  function handleCancelDelete() {
    if (deletingPath) return;
    setDocumentToDelete(null);
  }

  async function handleConfirmDelete() {
    if (!documentToDelete || deletingPath) return;

    setDeletingPath(documentToDelete.path);
    setError("");
    setNotice("");

    try {
      const result = await api.deleteDocument(documentToDelete.path);
      setStatus(result);
      setNotice(`${documentToDelete.filename} deleted.`);
      setDocumentToDelete(null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setDeletingPath("");
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f1e9] text-[#0f1f24]">
      <div className="grid min-h-screen grid-cols-1 lg:h-screen lg:grid-cols-[330px_1fr] lg:overflow-hidden">
        <Sidebar
          documents={documents}
          deletingPath={deletingPath}
          pasteText={pasteText}
          pasteTitle={pasteTitle}
          ready={ready}
          reindexing={reindexing}
          showTextPanel={showTextPanel}
          sidebarUploadRef={sidebarUploadRef}
          uploading={uploading}
          onDeleteDocument={handleDeleteDocument}
          onPaste={handlePaste}
          onPasteTextChange={setPasteText}
          onPasteTitleChange={setPasteTitle}
          onReindex={handleReindex}
          onToggleTextPanel={() => setShowTextPanel((current) => !current)}
          onUpload={handleUpload}
        />

        <section className="flex min-h-[calc(100vh-520px)] flex-col px-5 py-5 lg:h-screen lg:min-h-0 lg:overflow-hidden lg:px-8">
          <ChatHeader status={status} />
          <StatusNotice error={error} notice={notice} />
          <ChatPanel busy={busy} messages={messages} scrollRef={scrollRef}>
            <Composer
              busy={busy}
              composerUploadRef={composerUploadRef}
              question={question}
              uploading={uploading}
              onAsk={handleAsk}
              onQuestionChange={setQuestion}
              onUpload={handleUpload}
            />
          </ChatPanel>
        </section>
      </div>
      <DeleteDocumentDialog
        deleting={Boolean(deletingPath)}
        document={documentToDelete}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </main>
  );
}

export default App;
