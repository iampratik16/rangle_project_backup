export default function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-sm font-semibold text-zinc-800">{title}</h2>
      {sub && <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">{sub}</p>}
    </div>
  );
}
