import { Loader2, Paperclip, Send } from "lucide-react";

function Composer({
  busy,
  composerUploadRef,
  question,
  uploading,
  onAsk,
  onQuestionChange,
  onUpload,
}) {
  return (
    <form className="border-t border-[#e4ddd1] bg-[#fbfaf7] px-4 py-4" onSubmit={onAsk}>
      <div className="mx-auto flex max-w-6xl items-center rounded-md border border-[#d6cec1] bg-white shadow-sm focus-within:border-[#075b54] focus-within:ring-2 focus-within:ring-[#cce3dd]">
        <button
          className="grid size-12 shrink-0 place-items-center text-[#26383e] transition hover:text-[#075b54] disabled:text-[#9aa2a6]"
          disabled={uploading}
          onClick={() => composerUploadRef.current?.click()}
          title="Attach documents"
          type="button"
        >
          {uploading ? <Loader2 className="animate-spin" size={17} /> : <Paperclip size={17} />}
        </button>
        <div className="h-7 w-px bg-[#e4ddd1]" />
        <textarea
          className="max-h-32 min-h-12 flex-1 resize-none bg-transparent px-4 py-3 text-sm leading-6 outline-none"
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="Ask a question"
          rows={1}
        />
        <button
          className="m-2 grid size-10 shrink-0 place-items-center rounded-md bg-[#075b54] text-white shadow-sm transition hover:bg-[#064a44] disabled:bg-[#9bb0ac]"
          disabled={!question.trim() || busy}
          title="Send"
          type="submit"
        >
          {busy ? <Loader2 className="animate-spin" size={17} /> : <Send size={17} />}
        </button>
        <input
          ref={composerUploadRef}
          className="hidden"
          type="file"
          accept=".txt,.md,.pdf"
          multiple
          onChange={onUpload}
        />
      </div>
    </form>
  );
}

export default Composer;
