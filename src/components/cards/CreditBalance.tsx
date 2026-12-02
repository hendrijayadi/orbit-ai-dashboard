import { Calendar03Icon, Target02Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { CountUp, GrowY } from "@/components/ui/motion";
import { Card, CardHeader, Icon } from "@/components/ui/primitives";
import { credit } from "@/data/dashboard";

const MAX_BAR = 48;

export function CreditBalance() {
  const max = Math.max(...credit.daily.map((d) => d.v));
  return (
    <Card dark className="flex min-h-[372px] min-w-0 flex-col px-6 pb-6 pt-[22px]">
      <CardHeader
        dark
        icon={Wallet01Icon}
        title="Credit balance"
        subtitle="Prepaid credits"
        right={
          <span className="mt-2 whitespace-nowrap rounded-full border border-[#3b4551] px-2 py-[3px] text-xs font-medium leading-4 text-disabled">
            Auto top-up {credit.autoTopUp ? "on" : "off"}
          </span>
        }
      />

      <p className="mt-[18px] text-4xl font-medium leading-[48px] tracking-[-0.36px]">
        <CountUp value={credit.balance} delay={0.6} duration={1.4} />
      </p>
      <p className="mt-1 text-xs leading-[18px] text-soft">{credit.daysLeft}</p>

      {/* Daily spend */}
      <div className="mt-1 flex justify-between" aria-label="Daily spend">
        {credit.daily.map((d, i) => {
          const today = i === credit.todayIndex;
          return (
            <div key={i} className="flex w-[31px] flex-col items-center">
              <div className="flex h-12 w-full items-end">
                <GrowY
                  delay={0.7 + i * 0.06}
                  className={`block w-full rounded-xs ${today ? "bg-lime" : "bg-[#3b4551]"}`}
                  style={{ height: (d.v / max) * MAX_BAR }}
                />
              </div>
              <span className={`mt-[5px] text-xs leading-[18px] ${today ? "font-medium text-white" : "text-soft"}`}>
                {d.d}
              </span>
            </div>
          );
        })}
      </div>

      <dl className="mt-[11px] flex flex-col gap-2.5 text-xs">
        <div className="flex items-center gap-2">
          <Icon icon={Calendar03Icon} size={16} className="text-soft" />
          <dt className="flex-1 leading-[18px] text-soft">Spent this week</dt>
          <dd className="font-medium leading-4">{credit.spentThisWeek}</dd>
        </div>
        <div className="flex items-center gap-2">
          <Icon icon={Target02Icon} size={16} className="text-soft" />
          <dt className="flex-1 leading-[18px] text-soft">Monthly budget</dt>
          <dd className="font-medium leading-4">{credit.monthlyBudget}</dd>
        </div>
      </dl>

      <button
        type="button"
        className="mt-auto h-12 w-full rounded-full bg-surface px-4 text-base font-medium leading-6 text-strong transition-[background-color,transform] duration-150 hover:bg-neutral-soft active:scale-[0.98]"
      >
        Top up credits
      </button>
    </Card>
  );
}
