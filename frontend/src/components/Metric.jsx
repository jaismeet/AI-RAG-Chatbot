function Metric({ label, value }) {
  return (
    <div className="rounded-md border border-[#ded7ca] bg-white px-4 py-3 shadow-sm">
      <p className="text-xs text-[#5f6b70]">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-[#10252b]">{value}</p>
    </div>
  );
}

export default Metric;
