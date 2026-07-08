import { Bot, UserRound } from "lucide-react";
import SourceList from "./SourceList";

function ChatBubble({ message }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <article className="flex justify-end gap-3">
        <div className="max-w-[calc(100%-56px)] sm:max-w-[76%]">
          <div className="rounded-md bg-[#c96331] px-4 py-3 text-sm leading-7 text-white shadow-sm">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
          <p className="mt-2 text-right text-xs text-[#6a7479]">{message.time}</p>
        </div>
        <div className="grid size-10 shrink-0 place-items-center rounded-md bg-[#c96331] text-white shadow-sm">
          <UserRound size={16} />
        </div>
      </article>
    );
  }

  return (
    <article className="flex justify-start gap-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-md bg-[#075b54] text-white shadow-sm">
        <Bot size={16} />
      </div>
      <div className="max-w-[calc(100%-56px)] sm:max-w-[76%]">
        <div className="rounded-md border border-[#ded7ca] bg-white px-4 py-3 text-sm leading-7 text-[#13272d] shadow-sm">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        <p className="mt-2 text-xs text-[#6a7479]">{message.time}</p>
        <SourceList sources={message.sources} />
      </div>
    </article>
  );
}

export default ChatBubble;
