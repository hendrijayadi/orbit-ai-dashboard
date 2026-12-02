import { Badge, Card } from "@/components/ui/primitives";

export function KpiCard({
  label,
  value,
  delta,
  note,
}: {
  label: string;
  value: string;
  delta: string;
  note: string;
}) {
  return (
    <Card className="flex flex-col gap-2 px-5 py-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium leading-5 text-strong">{label}</h2>
        <Badge>{delta}</Badge>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-[32px] font-medium leading-10 tracking-[-0.32px] text-strong">{value}</p>
        <p className="text-xs leading-[18px] text-muted">{note}</p>
      </div>
    </Card>
  );
}
