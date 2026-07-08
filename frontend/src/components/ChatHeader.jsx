import { ChevronDown } from "lucide-react";
import BackendStatus from "./BackendStatus";

function ChatHeader({ status }) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <BackendStatus status={status} />

      <div className="flex items-center gap-3">
        <button
          className="flex h-11 items-center gap-2 rounded-md border border-[#ded7ca] bg-white px-4 text-sm text-[#49565c] shadow-sm"
          title="Configured backend model"
          type="button"
        >
          <span>Model:</span>
          <span className="font-medium text-[#14282e]">{status?.model ?? "gemini"}</span>
          <ChevronDown size={14} />
        </button>
      </div>
    </header>
  );
}

export default ChatHeader;
