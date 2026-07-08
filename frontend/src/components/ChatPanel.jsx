import ChatBubble from "./ChatBubble";
import ThinkingBubble from "./ThinkingBubble";

function ChatPanel({ busy, children, messages, scrollRef }) {
  return (
    <div className="flex min-h-[560px] flex-1 flex-col overflow-hidden rounded-md border border-[#ded7ca] bg-[#fffdf9] shadow-sm lg:min-h-0">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-7">
          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))}
          {busy && <ThinkingBubble />}
          <div ref={scrollRef} />
        </div>
      </div>

      {children}
    </div>
  );
}

export default ChatPanel;
