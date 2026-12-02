"use client";

import {
  CreditCardIcon,
  Download04Icon,
  EyeIcon,
  File02Icon,
  Invoice01Icon,
  Mail01Icon,
  SparklesIcon,
  Target02Icon,
  Tick02Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { useOverlays } from "@/components/overlays/OverlayProvider";
import { FadeIn, RevealX } from "@/components/ui/motion";
import { MenuDivider, MenuItem, Modal, Popover } from "@/components/ui/overlay";
import { Card, CardHeader, Icon } from "@/components/ui/primitives";
import { Toast, useToast } from "@/components/ui/toast";
import { FieldLabel, inputBox, ModalFooter, ModalHeader, Select } from "@/components/usage/UsageModals";
import { user } from "@/data/dashboard";
import { budget, usageModels, usd } from "@/data/usage";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Invoice = { id: string; period: string; amount: number; status: "progress" | "paid"; due?: string; kind: "usage" | "topup" };

const invoices: Invoice[] = [
  { id: "INV-2026-011", period: "Oct 15 – Nov 14", amount: 1312.4, status: "progress", due: "Nov 15", kind: "usage" },
  { id: "CR-2026-014", period: "Credit top-up · Nov 1", amount: 500, status: "paid", kind: "topup" },
  { id: "INV-2026-010", period: "Sep 15 – Oct 14", amount: 1846.2, status: "paid", kind: "usage" },
  { id: "INV-2026-009", period: "Aug 15 – Sep 14", amount: 1702.9, status: "paid", kind: "usage" },
  { id: "INV-2026-008", period: "Jul 15 – Aug 14", amount: 1588.1, status: "paid", kind: "usage" },
  { id: "INV-2026-007", period: "Jun 15 – Jul 14", amount: 1420.6, status: "paid", kind: "usage" },
];

const plans = [
  { id: "starter", name: "Starter", price: 120, features: ["100M tokens per month", "1 environment", "Community support", "Logs kept 7 days"] },
  { id: "pro", name: "Pro", price: 200, features: ["1B tokens per month", "2 environments", "Email and chat support", "Logs kept 30 days"] },
  { id: "enterprise", name: "Enterprise", price: null, features: ["Custom token limits", "Unlimited environments", "SSO and audit logs", "Dedicated support"] },
] as const;
type PlanId = (typeof plans)[number]["id"];

type Details = { email: string; company: string; taxId: string; address: string; city: string; country: string };

/** Rincian tagihan per invoice (dibagi per model sesuai porsi spend). */
function lineItems(inv: Invoice) {
  if (inv.kind === "topup") return [{ label: "Prepaid credits", amount: inv.amount }];
  const total = usageModels.reduce((s, m) => s + m.spend, 0);
  const items = usageModels.map((m) => ({ label: `${m.label} usage`, amount: +((m.spend / total) * (inv.amount - 200)).toFixed(2) }));
  return [{ label: "Pro plan", amount: 200 }, ...items];
}

/* ------------------------------------------------------------------ */
/* File download                                                       */
/* ------------------------------------------------------------------ */

function save(name: string, content: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/** PDF satu halaman yang valid, dibuat manual (tanpa library). */
function invoicePdf(inv: Invoice, details: Details) {
  const esc = (s: string) => s.replace(/[\\()]/g, "\\$&").replace(/[^\x20-\x7e]/g, "-");
  const lines = [
    ["Orbit AI", 20],
    [`Invoice ${inv.id}`, 14],
    [`Period: ${inv.period}`, 11],
    [`Billed to: ${details.company || details.email}`, 11],
    ["", 11],
    ...lineItems(inv).map((l) => [`${l.label}  ${usd(l.amount)}`, 11] as const),
    ["", 11],
    [`Total  ${usd(inv.amount)}`, 13],
    [`Status: ${inv.status === "paid" ? "Paid" : `Due ${inv.due}`}`, 11],
  ] as const;
  let y = 780;
  const text = lines
    .map(([t, size]) => {
      const op = `BT /F1 ${size} Tf 56 ${y} Td (${esc(String(t))}) Tj ET`;
      y -= Number(size) + 10;
      return op;
    })
    .join("\n");
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return pdf;
}

/* ------------------------------------------------------------------ */
/* Kartu                                                               */
/* ------------------------------------------------------------------ */

function Meter({ pct, color, delay }: { pct: number; color: string; delay: number }) {
  return (
    <RevealX delay={delay} className="mt-1.5 flex h-2.5 gap-1">
      <span className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      <span className="hatch h-full flex-1 rounded-full" />
    </RevealX>
  );
}

function PlanCard({ plan, scheduled, onChange }: { plan: PlanId; scheduled: PlanId | null; onChange: () => void }) {
  const p = plans.find((x) => x.id === plan)!;
  const next = scheduled ? plans.find((x) => x.id === scheduled)! : null;
  return (
    <Card className="flex min-w-0 flex-col px-6 pb-3 pt-[22px]">
      <CardHeader
        icon={SparklesIcon}
        tileClassName="rounded-full bg-brand-weak text-brand"
        title={`${p.name} plan`}
        subtitle={next ? `Billed monthly · ${next.name} from Nov 15` : "Billed monthly · Renews Nov 15"}
        right={
          <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-success-weak px-2 py-0.5 text-xs font-medium text-success">
            <span className="size-1.5 rounded-full bg-emerald" />
            Current
          </span>
        }
      />
      <p className="mt-6 flex items-baseline gap-2">
        <span className="text-4xl font-medium leading-[48px] tracking-[-0.36px] text-strong">{p.price ? `$${p.price}` : "Custom"}</span>
        {p.price && <span className="text-xs text-muted">/ month</span>}
      </p>
      <div className="mt-4 flex justify-between text-xs">
        <span className="text-muted">Tokens included</span>
        <span className="font-medium text-strong">531M of 1B</span>
      </div>
      <Meter pct={53} color="var(--color-brand)" delay={0.4} />
      <div className="mt-4 flex justify-between text-xs">
        <span className="text-muted">Image generations</span>
        <span className="font-medium text-strong">3,120 of 5,000</span>
      </div>
      <Meter pct={62} color="var(--color-lime)" delay={0.5} />
      <div className="mt-auto flex items-center justify-between border-t border-stroke-soft pt-3">
        <button type="button" onClick={onChange} className="text-xs font-medium text-brand hover:underline">
          Compare plans
        </button>
        <button type="button" onClick={onChange} className="h-9 rounded-full border border-stroke px-3.5 text-xs font-medium text-strong hover:bg-neutral-weak">
          Change plan
        </button>
      </div>
    </Card>
  );
}

function CycleCard() {
  const pct = (budget.spent / budget.amount) * 100;
  return (
    <Card className="flex min-w-0 flex-col px-6 pb-4 pt-[22px]">
      <CardHeader
        icon={Target02Icon}
        tileClassName="rounded-full bg-brand-weak text-brand"
        title="This billing cycle"
        subtitle={`Oct 15 – Nov 14 · Day ${budget.dayOfCycle} of ${budget.daysInCycle}`}
      />
      <p className="mt-6 flex items-baseline gap-3">
        <span className="text-4xl font-medium leading-[48px] tracking-[-0.36px] text-strong">{usd(budget.spent)}</span>
        <span className="text-xs text-muted">of {usd(budget.amount, 0)} budget</span>
      </p>
      <div className="relative mt-4">
        <RevealX delay={0.45} className="flex h-4 gap-1">
          <span className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
          <span className="hatch h-full flex-1 rounded-full" />
        </RevealX>
        <span className="absolute -top-1.5 right-0 h-7 w-0.5 rounded-[1px] bg-red" aria-hidden />
      </div>
      <dl className="mt-5 flex flex-col gap-2 text-xs">
        {(
          [
            ["Usage charges", usd(budget.spent), false],
            ["Projected by Nov 14", usd(budget.projected, 0), true],
            ["Next invoice", "Nov 15", false],
          ] as const
        ).map(([k, v, danger]) => (
          <div key={k} className="flex justify-between">
            <dt className="text-muted">{k}</dt>
            <dd className={`font-medium ${danger ? "text-danger" : "text-strong"}`}>{v}</dd>
          </div>
        ))}
      </dl>
      <Link href="/usage" className="mt-auto border-t border-stroke-soft pt-3 text-xs font-medium text-brand hover:underline">
        View usage →
      </Link>
    </Card>
  );
}

function CreditCard() {
  const { openTopUp } = useOverlays();
  return (
    <Card dark className="flex min-w-0 flex-col px-6 pb-5 pt-[22px]">
      <CardHeader
        dark
        icon={Wallet01Icon}
        title="Credit balance"
        subtitle="Prepaid credits"
        right={<span className="mt-2 whitespace-nowrap rounded-full border border-[#3b4551] px-2 py-[3px] text-xs font-medium text-disabled">Auto top-up off</span>}
      />
      <p className="mt-5 text-4xl font-medium leading-[48px] tracking-[-0.36px]">$1,240.50</p>
      <p className="mt-1 text-xs text-soft">≈ 18 days left at current usage</p>
      <dl className="mt-5 flex flex-col gap-2.5 text-xs">
        <div className="flex justify-between">
          <dt className="text-soft">Last top-up</dt>
          <dd className="font-medium">$500 · Nov 1</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-soft">Used this cycle</dt>
          <dd className="font-medium">{usd(budget.spent)}</dd>
        </div>
      </dl>
      <button
        type="button"
        onClick={openTopUp}
        className="mt-auto h-12 w-full rounded-full bg-surface text-base font-medium text-strong transition-[background-color,transform] hover:bg-neutral-soft active:scale-[0.98]"
      >
        Top up credits
      </button>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Halaman                                                             */
/* ------------------------------------------------------------------ */

export function BillingView() {
  const [plan] = useState<PlanId>("pro");
  // Perubahan plan berlaku di siklus berikutnya, jadi disimpan sebagai jadwal
  const [scheduled, setScheduled] = useState<PlanId | null>(null);
  const [modal, setModal] = useState<null | "plan" | "details">(null);
  const [lineInvoice, setLineInvoice] = useState<Invoice | null>(null);
  const [details, setDetails] = useState<Details>({ email: user.email, company: "", taxId: "", address: "", city: "", country: "" });
  const toast = useToast();

  const downloadAll = () => {
    const rows = [["invoice", "period", "amount_usd", "status"], ...invoices.map((i) => [i.id, `"${i.period}"`, i.amount, i.status === "paid" ? "paid" : "in progress"])];
    save("orbit-invoices.csv", rows.map((r) => r.join(",")).join("\n"), "text/csv");
  };

  const detailRows: [string, string][] = [
    ["Billing email", details.email],
    ["Company", details.company],
    ["Tax ID", details.taxId],
    ["Address", [details.address, details.city, details.country].filter(Boolean).join(", ")],
  ];

  return (
    <>
      <FadeIn index={0}>
        <header className="relative z-20 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-[28px] font-medium leading-9 tracking-[-0.32px] sm:text-[32px] sm:leading-10">Billing</h1>
            <p className="mt-0.5 text-sm leading-[22px] text-muted">Plan, credits and invoices for Orbit AI</p>
          </div>
          <button
            type="button"
            onClick={downloadAll}
            className="flex h-11 items-center gap-2 self-start rounded-full border border-stroke bg-surface px-[18px] text-sm font-medium text-strong hover:bg-neutral-weak md:self-auto"
          >
            <Icon icon={Download04Icon} size={18} />
            Download invoices
          </button>
        </header>
      </FadeIn>

      <div className="mt-4 flex flex-col gap-4">
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <FadeIn index={1} className="min-w-0">
            <PlanCard plan={plan} scheduled={scheduled} onChange={() => setModal("plan")} />
          </FadeIn>
          <FadeIn index={2} className="min-w-0">
            <CycleCard />
          </FadeIn>
          <FadeIn index={3} className="min-w-0">
            <CreditCard />
          </FadeIn>
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <FadeIn index={4} className="relative z-10 min-w-0">
            <Card className="flex min-w-0 flex-col px-6 pb-5 pt-[22px]">
              <CardHeader icon={Invoice01Icon} tileClassName="rounded-full bg-neutral-weak text-strong" title="Invoices" subtitle="Monthly usage and credit top-ups" />
              <div className="-mx-6 mt-6 overflow-x-auto px-6 xl:overflow-visible">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-stroke-soft text-soft">
                    <tr>
                      <th className="pb-2 font-medium">INVOICE</th>
                      <th className="pb-2 font-medium">PERIOD</th>
                      <th className="pb-2 text-right font-medium">AMOUNT</th>
                      <th className="pb-2 pl-10 font-medium">STATUS</th>
                      <th className="w-12" />
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv) => (
                      <tr key={inv.id} className="h-[60px] border-b border-stroke-soft">
                        <td className="text-sm font-medium text-strong">{inv.id}</td>
                        <td className="text-muted">{inv.period}</td>
                        <td className="text-right text-sm font-medium text-strong">{usd(inv.amount)}</td>
                        <td className="pl-10">
                          {inv.status === "paid" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-weak px-2 py-0.5 font-medium text-success">
                              <span className="size-1.5 rounded-full bg-emerald" />
                              Paid
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-weak px-2 py-0.5 font-medium text-brand">
                              <span className="size-1.5 rounded-full bg-brand" />
                              In progress
                            </span>
                          )}
                        </td>
                        <td className="text-right">
                          {inv.status === "progress" ? (
                            <span className="text-muted">{inv.due}</span>
                          ) : (
                            <Popover
                              align="end"
                              width={220}
                              className="p-[7px]"
                              wrapperClassName="relative inline-block"
                              trigger={(props) => (
                                <button
                                  type="button"
                                  aria-label={`Actions for ${inv.id}`}
                                  {...props}
                                  className="flex size-8 items-center justify-center rounded-full border border-stroke text-strong hover:bg-neutral-weak"
                                >
                                  <Icon icon={Download04Icon} size={16} />
                                </button>
                              )}
                            >
                              {(close) => (
                                <>
                                  <MenuItem
                                    icon={Download04Icon}
                                    onClick={() => {
                                      save(`${inv.id}.pdf`, invoicePdf(inv, details), "application/pdf");
                                      close();
                                    }}
                                  >
                                    Download PDF
                                  </MenuItem>
                                  <MenuItem
                                    icon={File02Icon}
                                    onClick={() => {
                                      const items = lineItems(inv);
                                      save(`${inv.id}.csv`, ["item,amount_usd", ...items.map((l) => `${l.label},${l.amount}`)].join("\n"), "text/csv");
                                      close();
                                    }}
                                  >
                                    Download CSV
                                  </MenuItem>
                                  <MenuItem
                                    icon={Mail01Icon}
                                    onClick={() => {
                                      close();
                                      toast.show(`${inv.id} sent to ${details.email}.`);
                                    }}
                                  >
                                    Email invoice
                                  </MenuItem>
                                  <MenuDivider />
                                  <MenuItem
                                    icon={EyeIcon}
                                    onClick={() => {
                                      close();
                                      setLineInvoice(inv);
                                    }}
                                  >
                                    View line items
                                  </MenuItem>
                                </>
                              )}
                            </Popover>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-auto pt-5 text-xs text-muted">Invoices are emailed to {details.email}</p>
            </Card>
          </FadeIn>

          <FadeIn index={5} className="min-w-0">
            <Card className="flex min-w-0 flex-col px-6 pb-6 pt-[22px]">
              <CardHeader icon={CreditCardIcon} tileClassName="rounded-full bg-neutral-weak text-strong" title="Payment method" subtitle="Charged on the 15th" />
              <div className="on-dark relative mt-6 h-[140px] overflow-hidden rounded-xl bg-contrast p-5 text-white">
                <span className="absolute -right-10 -top-12 size-[150px] rounded-full bg-brand" aria-hidden />
                <span className="absolute -bottom-14 -right-6 size-[112px] rounded-full bg-lime" aria-hidden />
                <p className="relative text-sm font-medium">VISA</p>
                <p className="relative mt-8 text-base tracking-wider">•••• •••• •••• 4242</p>
                <p className="relative mt-2 text-xs text-white/70">Expires 08/28</p>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => toast.show("Card changes open in the secure checkout (not available in this demo).")}
                  className="h-9 rounded-full border border-stroke px-3.5 text-xs font-medium text-strong hover:bg-neutral-weak"
                >
                  Change
                </button>
                <button
                  type="button"
                  onClick={() => toast.show("Backup cards open in the secure checkout (not available in this demo).")}
                  className="text-xs font-medium text-brand hover:underline"
                >
                  + Add backup card
                </button>
              </div>
              <div className="mt-5 border-t border-stroke-soft pt-5">
                <div className="flex justify-between">
                  <p className="text-xs font-medium text-soft">BILLING DETAILS</p>
                  <button type="button" onClick={() => setModal("details")} className="text-xs font-medium text-brand hover:underline">
                    Edit
                  </button>
                </div>
                <dl className="mt-3 flex flex-col gap-2.5">
                  {detailRows.map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-muted">{k}</dt>
                      <dd className={`text-sm ${v ? "text-strong" : "text-soft"}`}>{v || "Not set"}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Card>
          </FadeIn>
        </section>
      </div>

      <ChangePlanModal
        open={modal === "plan"}
        onClose={() => setModal(null)}
        current={plan}
        scheduled={scheduled}
        onPick={(id) => {
          if (id === "enterprise") toast.show("Thanks! Our sales team will reach out within 1 business day.");
          else if (id === plan) {
            setScheduled(null);
            toast.show(`You'll stay on ${plans.find((p) => p.id === id)!.name}.`);
          } else {
            setScheduled(id);
            toast.show(`Switching to ${plans.find((p) => p.id === id)!.name} on Nov 15.`);
          }
        }}
      />
      <DetailsModal
        open={modal === "details"}
        onClose={() => setModal(null)}
        value={details}
        onSave={(d) => {
          setDetails(d);
          toast.show("Billing details saved.");
        }}
      />
      <Modal open={lineInvoice !== null} onClose={() => setLineInvoice(null)} label="Line items" className="max-w-[480px] rounded-card">
        {lineInvoice && (
          <>
            <ModalHeader title={lineInvoice.id} subtitle={lineInvoice.period} onClose={() => setLineInvoice(null)} />
            <dl className="flex flex-col px-[27px] py-4">
              {lineItems(lineInvoice).map((l) => (
                <div key={l.label} className="flex justify-between border-b border-stroke-soft py-3 text-sm">
                  <dt className="text-strong">{l.label}</dt>
                  <dd className="font-medium text-strong">{usd(l.amount)}</dd>
                </div>
              ))}
              <div className="flex justify-between py-3 text-base font-medium">
                <dt>Total</dt>
                <dd>{usd(lineInvoice.amount)}</dd>
              </div>
            </dl>
          </>
        )}
      </Modal>
      <Toast message={toast.message} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

function ChangePlanModal({
  open,
  onClose,
  current,
  scheduled,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  current: PlanId;
  scheduled: PlanId | null;
  onPick: (id: PlanId) => void;
}) {
  const currentPlan = plans.find((p) => p.id === current)!;
  return (
    <Modal open={open} onClose={onClose} label="Change plan" className="max-w-[920px] rounded-card">
      <ModalHeader title="Change plan" subtitle={`You are on ${currentPlan.name}. Changes apply from the next billing cycle.`} onClose={onClose} />
      <div className="grid grid-cols-1 gap-4 px-[27px] py-6 md:grid-cols-3">
        {plans.map((p) => {
          const isCurrent = p.id === current;
          const isScheduled = p.id === scheduled;
          const cheaper = (p.price ?? Infinity) < (currentPlan.price ?? Infinity);
          return (
            <div key={p.id} className={`flex min-h-[420px] flex-col rounded-2xl p-6 ${isCurrent ? "border-2 border-brand bg-brand-weak p-[23px]" : "border border-stroke"}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-strong">{p.name}</h3>
                {isCurrent && <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-on-color">Current</span>}
                {isScheduled && <span className="rounded-full bg-warning-weak px-2 py-0.5 text-xs font-medium text-warning">From Nov 15</span>}
              </div>
              <p className="mt-3 flex items-baseline gap-1.5 border-b border-stroke-soft pb-5">
                <span className="text-3xl font-medium text-strong">{p.price ? `$${p.price}` : "Custom"}</span>
                {p.price && <span className="text-xs text-muted">/ month</span>}
              </p>
              <ul className="mt-5 flex flex-col gap-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-xs text-strong">
                    <Icon icon={Tick02Icon} size={15} className={isCurrent ? "text-brand" : "text-strong"} />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={(isCurrent && !scheduled) || isScheduled}
                onClick={() => {
                  onPick(p.id);
                  onClose();
                }}
                className={`mt-auto h-11 rounded-full text-sm font-medium transition-opacity ${
                  (isCurrent && !scheduled) || isScheduled
                    ? "bg-surface/60 text-soft"
                    : p.price === null
                      ? "bg-contrast text-white hover:opacity-90"
                      : "border border-stroke bg-surface text-strong hover:bg-neutral-weak"
                }`}
              >
                {isScheduled
                  ? "Scheduled"
                  : isCurrent
                    ? scheduled
                      ? "Keep current plan"
                      : "Current plan"
                    : p.price === null
                      ? "Contact sales"
                      : cheaper
                        ? "Downgrade"
                        : "Upgrade"}
              </button>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

function DetailsModal({ open, onClose, value, onSave }: { open: boolean; onClose: () => void; value: Details; onSave: (d: Details) => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Billing details" className="max-w-[480px] rounded-card">
      <DetailsForm onClose={onClose} value={value} onSave={onSave} />
    </Modal>
  );
}

function DetailsForm({ onClose, value, onSave }: { onClose: () => void; value: Details; onSave: (d: Details) => void }) {
  const [d, setD] = useState(value);
  const field = (k: keyof Details, l: string, placeholder: string, extra?: { autofocus?: boolean; type?: string }) => (
    <div>
      <FieldLabel htmlFor={`bd-${k}`}>
        <span className="mt-3.5 block">{l}</span>
      </FieldLabel>
      <div className={`${inputBox} h-11`}>
        <input
          id={`bd-${k}`}
          data-autofocus={extra?.autofocus || undefined}
          type={extra?.type ?? "text"}
          value={d[k]}
          placeholder={placeholder}
          onChange={(e) => setD({ ...d, [k]: e.target.value })}
          className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none placeholder:text-soft"
        />
      </div>
    </div>
  );
  const validEmail = /^\S+@\S+\.\S+$/.test(d.email);
  return (
    <>
      <ModalHeader title="Billing details" subtitle="Shown on every invoice" onClose={onClose} />
      <div className="px-[27px] pb-6 pt-1">
        {field("email", "BILLING EMAIL", "billing@company.com", { autofocus: true, type: "email" })}
        {!validEmail && <p className="mt-1 text-xs text-danger">Enter a valid email address.</p>}
        {field("company", "COMPANY NAME", "Company")}
        {field("taxId", "TAX ID", "Tax ID")}
        {field("address", "ADDRESS LINE", "Street and number")}
        <div className="grid grid-cols-2 gap-3">
          {field("city", "CITY", "City")}
          <div>
            <FieldLabel>
              <span className="mt-3.5 block">COUNTRY</span>
            </FieldLabel>
            <Select
              label="Country"
              value={d.country}
              onChange={(v) => setD({ ...d, country: v })}
              options={[
                { value: "", label: "Country" },
                ...["Indonesia", "Singapore", "Malaysia", "Australia", "United States", "United Kingdom", "Germany", "Japan"].map((c) => ({ value: c, label: c })),
              ]}
              className="h-11"
            />
          </div>
        </div>
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel="Save details"
        disabled={!validEmail}
        onSubmit={() => {
          onSave(d);
          onClose();
        }}
      />
    </>
  );
}
