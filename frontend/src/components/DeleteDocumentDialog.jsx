import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

function DeleteDocumentDialog({ deleting, document, onCancel, onConfirm }) {
  if (!document) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#10252b]/45 px-4">
      <section
        aria-labelledby="delete-document-title"
        aria-modal="true"
        className="w-full max-w-md rounded-md border border-[#e2dbcf] bg-white p-5 shadow-xl"
        role="dialog"
      >
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-md bg-[#fff1ed] text-[#b84725]">
            <AlertTriangle size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="delete-document-title" className="text-base font-semibold text-[#10252b]">
              Delete indexed file
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#536167]">
              Remove <span className="font-medium text-[#172b31]">{document.filename}</span> from
              the knowledge folder and rebuild the index.
            </p>
          </div>
          <button
            aria-label="Cancel delete"
            className="grid size-8 shrink-0 place-items-center rounded-md text-[#66737a] transition hover:bg-[#f4eee5] hover:text-[#172b31]"
            disabled={deleting}
            onClick={onCancel}
            type="button"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            className="h-10 rounded-md border border-[#d8d1c5] bg-white px-4 text-sm font-medium text-[#26383e] transition hover:border-[#075b54] hover:text-[#075b54] disabled:text-[#9aa2a6]"
            disabled={deleting}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#b84725] px-4 text-sm font-semibold text-white transition hover:bg-[#9f3d20] disabled:bg-[#cfb3a4]"
            disabled={deleting}
            onClick={onConfirm}
            type="button"
          >
            {deleting ? <Loader2 className="animate-spin" size={15} /> : <Trash2 size={15} />}
            Delete file
          </button>
        </div>
      </section>
    </div>
  );
}

export default DeleteDocumentDialog;
