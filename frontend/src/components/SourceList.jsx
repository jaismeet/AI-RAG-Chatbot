import { ChevronDown, FileText } from "lucide-react";

function SourceList({ sources }) {
  if (!sources?.length) return null;

  return (
    <div className="mt-5 rounded-md border border-[#ded7ca] bg-[#fffdf9] p-3 shadow-sm">
      <p className="mb-2 text-sm font-semibold text-[#172b31]">Sources</p>
      <div className="space-y-2">
        {sources.map((source, index) => (
          <details
            className="group rounded-md border border-[#e1dacd] bg-white text-sm"
            key={`${source.source}-${source.title}-${index}`}
          >
            <summary className="grid cursor-pointer grid-cols-[1fr_auto] items-center gap-3 px-3 py-3">
              <div className="grid min-w-0 grid-cols-[20px_minmax(150px,240px)_1fr] items-center gap-3">
                <FileText className="text-[#536167]" size={15} />
                <div className="min-w-0">
                  <p className="truncate font-medium text-[#172b31]">{source.title}</p>
                  <p className="text-xs text-[#6c777c]">Source document</p>
                </div>
                <p className="hidden truncate border-l border-[#ebe5dc] pl-4 text-xs leading-5 text-[#66737a] md:block">
                  {source.snippet}
                </p>
              </div>
              <ChevronDown className="transition group-open:rotate-180" size={15} />
            </summary>
            <p className="border-t border-[#ebe5dc] px-3 py-3 text-xs leading-5 text-[#536167] md:hidden">
              {source.snippet}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}

export default SourceList;
