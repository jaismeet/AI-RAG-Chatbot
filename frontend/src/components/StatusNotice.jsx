import { AlertCircle, CheckCircle2 } from "lucide-react";

function StatusNotice({ error, notice }) {
  if (!error && !notice) return null;

  return (
    <div
      className={`mb-4 flex items-start gap-2 rounded-md border px-3 py-2 text-sm ${
        error
          ? "border-[#e3afa2] bg-[#fff4ef] text-[#994126]"
          : "border-[#bfd7c8] bg-[#f1faf4] text-[#266238]"
      }`}
    >
      {error ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
      <span>{error || notice}</span>
    </div>
  );
}

export default StatusNotice;
