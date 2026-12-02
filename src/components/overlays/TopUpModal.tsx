"use client";

import { Cancel01Icon, CreditCardIcon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { Icon } from "@/components/ui/primitives";
import { Modal, Toggle } from "@/components/ui/overlay";
import { creditBalanceValue, topUpAmounts } from "@/data/dashboard";

const usd = (v: number, decimals = 2) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;

export function TopUpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Top up credits" className="max-w-[480px] rounded-card">
      {/* Isi dipasang ulang setiap modal dibuka, jadi state otomatis kembali ke awal */}
      <TopUpForm onClose={onClose} />
    </Modal>
  );
}

function TopUpForm({ onClose }: { onClose: () => void }) {
  const [preset, setPreset] = useState<number | null>(500);
  const [custom, setCustom] = useState("");
  const [autoTopUp, setAutoTopUp] = useState(false);

  const customValue = parseFloat(custom.replace(/[^0-9.]/g, ""));
  const amount = custom ? (Number.isFinite(customValue) ? customValue : 0) : (preset ?? 0);

  return (
    <>
      <div className="px-[27px] pb-[15px] pt-[23px]">
        <div className="flex items-start justify-between">
          <h2 className="pt-1 text-xl font-medium leading-6 text-strong">Top up credits</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-full bg-neutral-weak text-strong transition-colors hover:bg-neutral-soft"
          >
            <Icon icon={Cancel01Icon} size={20} />
          </button>
        </div>
        <div className="mt-[5px] flex justify-between text-xs">
          <span className="leading-[18px] text-muted">Current balance</span>
          <span className="font-medium leading-4 text-strong">{usd(creditBalanceValue)}</span>
        </div>
      </div>

      <div className="border-t border-stroke-soft px-[27px] pb-5 pt-[18px]">
        <p className="text-xs font-medium leading-4 text-soft">AMOUNT</p>
        <div role="radiogroup" aria-label="Amount" className="mt-[7px] grid grid-cols-2 gap-2 sm:grid-cols-4">
          {topUpAmounts.map((a) => {
            const selected = !custom && preset === a;
            return (
              <button
                key={a}
                type="button"
                role="radio"
                aria-checked={selected}
                data-autofocus={a === 500 ? true : undefined}
                onClick={() => {
                  setPreset(a);
                  setCustom("");
                }}
                className={`h-12 rounded-xl text-base transition-colors ${
                  selected
                    ? "border-2 border-brand bg-brand-weak font-medium text-strong"
                    : "border border-stroke bg-surface text-strong hover:bg-neutral-weak"
                }`}
              >
                {usd(a, 0)}
              </button>
            );
          })}
        </div>
        <label className="mt-3 flex h-11 items-center rounded-lg border border-stroke px-[15px] focus-within:border-brand">
          <input
            inputMode="decimal"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Custom amount"
            className="min-w-0 flex-1 bg-transparent text-sm leading-[22px] text-strong outline-none placeholder:text-soft"
          />
          <span className="text-xs font-medium leading-4 text-muted">USD</span>
        </label>

        <p className="mt-[22px] text-xs font-medium leading-4 text-soft">PAYMENT METHOD</p>
        <div className="mt-[7px] flex h-14 items-center gap-3 rounded-xl bg-neutral-weak px-3">
          <span className="flex h-8 w-10 items-center justify-center rounded-xs bg-surface text-strong">
            <Icon icon={CreditCardIcon} size={20} />
          </span>
          <div className="flex-1">
            <p className="text-sm font-medium leading-5 text-strong">Visa ending in 4242</p>
            <p className="text-xs leading-[18px] text-muted">Expires 08/28</p>
          </div>
          <button type="button" className="pr-2 text-xs font-medium leading-4 text-brand hover:underline">
            Change
          </button>
        </div>

        <div className="mt-4 flex h-16 items-center gap-3 rounded-xl border border-stroke px-[15px]">
          <div className="flex-1">
            <p className="text-sm font-medium leading-5 text-strong">Auto top-up</p>
            <p className="text-xs leading-[18px] text-muted">Add $500 when balance drops below $200</p>
          </div>
          <Toggle checked={autoTopUp} onChange={setAutoTopUp} label="Auto top-up" />
        </div>
      </div>

      <div className="border-t border-stroke-soft px-[27px] pb-5 pt-[13px]">
        <div className="flex items-center justify-between">
          <span className="text-xs leading-[18px] text-muted">New balance</span>
          <span className="text-lg font-medium leading-6 tabular-nums text-strong">
            {usd(creditBalanceValue + amount)}
          </span>
        </div>
        <div className="mt-[17px] grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full border border-stroke bg-surface text-sm font-medium text-strong transition-[background-color,transform] hover:bg-neutral-weak active:scale-[0.98]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={amount <= 0}
            onClick={onClose}
            className="h-11 rounded-full bg-contrast text-sm font-medium text-white transition-[opacity,transform] hover:opacity-90 active:scale-[0.98] disabled:opacity-40"
          >
            Pay {usd(amount, amount % 1 ? 2 : 0)}
          </button>
        </div>
      </div>
    </>
  );
}
