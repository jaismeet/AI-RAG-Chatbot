import { Bot, Loader2 } from "lucide-react";

function ThinkingBubble() {
  return (
    <article className="flex justify-start gap-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-md bg-[#075b54] text-white shadow-sm">
        <Bot size={16} />
      </div>
      <div className="rounded-md border border-[#ded7ca] bg-white px-4 py-3 text-sm text-[#536167] shadow-sm">
        <span className="inline-flex items-center gap-2">
          <Loader2 className="animate-spin" size={15} />
          Thinking
        </span>
      </div>
    </article>
  );
}

export default ThinkingBubble;
