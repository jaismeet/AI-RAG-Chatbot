import { CheckCircle2, FileText, Loader2, Trash2 } from "lucide-react";

function DocumentRow({ deleting, document, onDelete }) {
  return (
    <div className="flex min-h-14 items-center gap-3 rounded-md border border-[#e2dbcf] bg-white px-3 py-2 shadow-sm">
      <FileText className="shrink-0 text-[#526167]" size={16} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-[#172b31]" title={document.filename}>
          {document.filename}
        </p>
        <p className="text-xs text-[#6c777c]">{document.kind}</p>
      </div>
      <span className="shrink-0 text-xs text-[#6c777c]">{document.sizeLabel}</span>
      <CheckCircle2 className="shrink-0 text-[#2aa14a]" size={15} />
      <button
        aria-label={`Delete ${document.filename}`}
        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-[#7b858a] transition hover:bg-[#fff1ed] hover:text-[#b84725] disabled:text-[#b7bdc0]"
        disabled={deleting}
        onClick={() => onDelete(document)}
        title={`Delete ${document.filename}`}
        type="button"
      >
        {deleting ? <Loader2 className="animate-spin" size={15} /> : <Trash2 size={15} />}
        <span>Delete</span>
      </button>
    </div>
  );
}

export default DocumentRow;
