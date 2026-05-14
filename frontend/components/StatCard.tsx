type StatCardProps = {
  title: string;
  value: number;
  tone?: "blue" | "green" | "orange" | "red" | "slate";
};

const toneClasses = {
  blue: "bg-blue-50 text-blue-700 ring-blue-100",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  orange: "bg-amber-50 text-amber-700 ring-amber-100",
  red: "bg-red-50 text-red-700 ring-red-100",
  slate: "bg-slate-50 text-slate-700 ring-slate-100"
};

export function StatCard({ title, value, tone = "slate" }: StatCardProps) {
  return (
    <div className={`rounded-xl p-4 ring-1 ${toneClasses[tone]}`}>
      <p className="text-xs font-bold uppercase tracking-wide opacity-75">{title}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
    </div>
  );
}
