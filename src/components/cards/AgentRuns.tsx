import {
  BotIcon,
  CancelCircleIcon,
  ChartIncreaseIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  HeadphonesIcon,
  Search01Icon,
  Target02Icon,
} from "@hugeicons/core-free-icons";
import { CountUp, RevealX } from "@/components/ui/motion";
import { Badge, Card, CardFooterLink, CardHeader, ListRow } from "@/components/ui/primitives";
import { agentRuns, agents } from "@/data/dashboard";

const agentIcons = [HeadphonesIcon, ChartIncreaseIcon, Search01Icon];
const agentColors = ["bg-brand", "bg-lime", "bg-contrast"];

function BigStat({ value, unit, badge }: { value: string; unit: string; badge: string }) {
  return (
    <div className="mt-[18px] flex items-center justify-between gap-2">
      <p className="flex items-baseline gap-2.5">
        <span className="text-4xl font-medium leading-[48px] tracking-[-0.36px] text-strong">
          <CountUp value={value} delay={0.5} />
        </span>
        <span className="text-xs leading-[18px] text-muted">{unit}</span>
      </p>
      <Badge>{badge}</Badge>
    </div>
  );
}

export function AgentRunsByAgent() {
  const total = agents.reduce((s, a) => s + a.runs, 0);
  return (
    <Card className="flex min-h-[372px] min-w-0 flex-col px-6 pb-3.5 pt-[22px]">
      <CardHeader icon={BotIcon} title="Agent runs" subtitle="Last 7 days, by agent" />
      <BigStat value={agentRuns.total} unit="runs" badge={agentRuns.delta} />

      <RevealX delay={0.55} className="mt-3 flex h-3.5 gap-1">
        {agents.map((a, i) => (
          <span
            key={a.name}
            className={`h-full rounded-[7px] ${agentColors[i]}`}
            style={{ flexGrow: a.runs / total }}
          />
        ))}
      </RevealX>

      <div className="mb-4 mt-[22px] flex flex-col gap-2.5">
        {agents.map((a, i) => (
          <ListRow key={a.name} icon={agentIcons[i]} title={a.name} subtitle={a.detail} value={String(a.runs)} />
        ))}
      </div>

      <CardFooterLink note={`${agents.length} agents active`} link="Manage agents" />
    </Card>
  );
}

export function AgentRunsByResult() {
  const total = agentRuns.succeeded + agentRuns.failed;
  return (
    <Card className="flex min-h-[372px] min-w-0 flex-col px-6 pb-3.5 pt-[22px]">
      <CardHeader icon={Target02Icon} title="Agent runs" subtitle="Last 7 days, by result" />
      <BigStat value={agentRuns.successRate} unit="success" badge={agentRuns.successDelta} />

      <RevealX delay={0.55} className="mt-3 flex h-3.5 gap-1">
        <span className="h-full rounded-[7px] bg-lime" style={{ flexGrow: agentRuns.succeeded / total }} />
        <span className="h-full w-2 shrink-0 rounded-[5px] bg-red" />
      </RevealX>

      <div className="mb-4 mt-[22px] flex flex-col gap-2.5">
        <ListRow
          icon={CheckmarkCircle02Icon}
          title="Succeeded"
          subtitle="Completed without errors"
          value={agentRuns.succeeded.toLocaleString("en-US")}
        />
        <ListRow icon={CancelCircleIcon} title="Failed" subtitle={agentRuns.topFailure} value={String(agentRuns.failed)} />
        <ListRow icon={Clock01Icon} title="Avg. run time" subtitle={agentRuns.avgRunTimePrev} value={agentRuns.avgRunTime} />
      </div>

      <CardFooterLink note={agentRuns.lastFailure} link="View failed runs" />
    </Card>
  );
}
