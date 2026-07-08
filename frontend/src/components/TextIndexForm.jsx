import { CheckCircle2, Loader2 } from "lucide-react";

function TextIndexForm({
  pasteText,
  pasteTitle,
  uploading,
  onPaste,
  onPasteTextChange,
  onPasteTitleChange,
}) {
  return (
    <form className="mt-3 rounded-md border border-[#ded7ca] bg-white p-3 shadow-sm" onSubmit={onPaste}>
      <input
        className="h-9 w-full rounded-md border border-[#d8d1c5] bg-white px-3 text-sm outline-none transition focus:border-[#075b54] focus:ring-2 focus:ring-[#cce3dd]"
        value={pasteTitle}
        onChange={(event) => onPasteTitleChange(event.target.value)}
        placeholder="Title"
      />
      <textarea
        className="mt-2 h-24 w-full rounded-md border border-[#d8d1c5] bg-white px-3 py-2 text-sm leading-6 outline-none transition focus:border-[#075b54] focus:ring-2 focus:ring-[#cce3dd]"
        value={pasteText}
        onChange={(event) => onPasteTextChange(event.target.value)}
        placeholder="Paste text to index"
      />
      <button
        className="mt-2 flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#c96331] px-3 text-sm font-semibold text-white transition hover:bg-[#b75529] disabled:bg-[#cfb3a4]"
        disabled={!pasteText.trim() || uploading}
        type="submit"
      >
        {uploading ? <Loader2 className="animate-spin" size={15} /> : <CheckCircle2 size={15} />}
        Index text
      </button>
    </form>
  );
}

export default TextIndexForm;
