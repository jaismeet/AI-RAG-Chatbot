import { AlertCircle, Circle, Loader2 } from "lucide-react";

function BackendStatus({ status }) {
  if (!status) {
    return (
      <div className="inline-flex h-11 items-center gap-2 rounded-md border border-[#ded7ca] bg-white px-4 text-sm text-[#536167] shadow-sm">
        <Loader2 className="animate-spin" size={15} />
        Checking backend
      </div>
    );
  }

  const ready = Boolean(status.ready);
  return (
    <div
      className={`inline-flex h-11 items-center gap-2 rounded-md border px-4 text-sm font-medium shadow-sm ${
        ready
          ? "border-[#cce0d3] bg-[#f0faf3] text-[#174f31]"
          : "border-[#e6c2ae] bg-[#fff5ee] text-[#98451f]"
      }`}
    >
      {ready ? <Circle className="fill-current" size={10} /> : <AlertCircle size={15} />}
      {ready ? "Backend connected" : "API key needed"}
    </div>
  );
}

export default BackendStatus;
