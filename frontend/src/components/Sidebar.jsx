import {
  FilePlus2,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Upload,
} from "lucide-react";
import DocumentRow from "./DocumentRow";
import Metric from "./Metric";
import TextIndexForm from "./TextIndexForm";

function Sidebar({
  documents,
  deletingPath,
  pasteText,
  pasteTitle,
  ready,
  reindexing,
  showTextPanel,
  sidebarUploadRef,
  uploading,
  onDeleteDocument,
  onPaste,
  onPasteTextChange,
  onPasteTitleChange,
  onReindex,
  onToggleTextPanel,
  onUpload,
}) {
  return (
    <aside className="flex flex-col border-b border-[#ded7ca] bg-[#fbfaf7] px-6 py-6 lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden lg:border-b-0 lg:border-r">
      <div className="flex items-center gap-3">
        <div className="grid size-9 place-items-center rounded-md bg-[#075b54] text-white shadow-sm">
          <MessageSquareText size={17} />
        </div>
        <h1 className="text-lg font-semibold">Gemini RAG Chat</h1>
      </div>

      <section className="mt-8">
        <h2 className="text-[15px] font-semibold">Knowledge</h2>

        <label className="mt-4 flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#cfc8bb] bg-white px-4 py-5 text-center transition hover:border-[#075b54] hover:bg-[#fdfcf9]">
          {uploading ? (
            <Loader2 className="animate-spin text-[#075b54]" size={18} />
          ) : (
            <Upload className="text-[#182d33]" size={18} />
          )}
          <span className="mt-2 text-sm font-medium">Upload documents</span>
          <span className="mt-1 text-xs text-[#66737a]">TXT, MD, PDF up to 50MB</span>
          <input
            ref={sidebarUploadRef}
            className="hidden"
            type="file"
            accept=".txt,.md,.pdf"
            multiple
            onChange={onUpload}
          />
        </label>

        <button
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#075b54] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#064a44] disabled:bg-[#94aaa6]"
          disabled={uploading}
          onClick={onToggleTextPanel}
          type="button"
        >
          <FilePlus2 size={16} />
          Add text
        </button>

        {showTextPanel && (
          <TextIndexForm
            pasteText={pasteText}
            pasteTitle={pasteTitle}
            uploading={uploading}
            onPaste={onPaste}
            onPasteTextChange={onPasteTextChange}
            onPasteTitleChange={onPasteTitleChange}
          />
        )}

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Metric label="Files" value={documents.length} />
          <Metric label="Status" value={ready ? "Ready" : "Setup"} />
        </div>
      </section>

      <section className="mt-7 flex min-h-0 flex-col lg:flex-1">
        <h2 className="text-[15px] font-semibold">Indexed Files</h2>
        <div className="mt-3 max-h-[280px] space-y-2 overflow-auto pr-1 lg:min-h-0 lg:flex-1 lg:max-h-none">
          {documents.length ? (
            documents.map((document) => (
              <DocumentRow
                deleting={deletingPath === document.path}
                document={document}
                key={document.path}
                onDelete={onDeleteDocument}
              />
            ))
          ) : (
            <div className="rounded-md border border-[#ded7ca] bg-white px-3 py-4 text-sm text-[#66737a]">
              No documents indexed yet.
            </div>
          )}
        </div>

        <button
          className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#ded7ca] bg-white px-4 text-sm text-[#26383e] shadow-sm transition hover:border-[#075b54] hover:text-[#075b54] disabled:text-[#9aa2a6]"
          disabled={!ready || reindexing}
          onClick={onReindex}
          type="button"
        >
          <RefreshCw className={reindexing ? "animate-spin" : ""} size={16} />
          Re-index all documents
        </button>
      </section>
    </aside>
  );
}

export default Sidebar;
