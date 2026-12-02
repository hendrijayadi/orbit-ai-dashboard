"use client";

import {
  ArrowDown01Icon,
  BotIcon,
  ChartIncreaseIcon,
  CodeSquareIcon,
  Add01Icon,
  Globe02Icon,
  HeadphonesIcon,
  Message01Icon,
  BlockedIcon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { Popover, Toggle } from "@/components/ui/overlay";
import { Card, Icon } from "@/components/ui/primitives";
import { playModels, tools, unavailableModels, type Preset, type Settings, type ToolId } from "@/data/playground";

const toolIcons: Record<ToolId, IconSvgElement> = {
  knowledge_base: Message01Icon,
  web_search: Globe02Icon,
  code_interpreter: CodeSquareIcon,
};

export const presetStyle: Record<string, { icon: IconSvgElement; tile: string }> = {
  support: { icon: HeadphonesIcon, tile: "bg-brand-weak text-brand" },
  sales: { icon: ChartIncreaseIcon, tile: "bg-lime-weak text-lime-strong" },
  research: { icon: Search01Icon, tile: "bg-neutral-weak text-strong" },
  custom: { icon: BotIcon, tile: "bg-neutral-weak text-strong" },
};

const label = "mb-2 text-xs font-medium leading-4 text-soft";
const selectBox = (open: boolean) =>
  `flex h-12 w-full items-center gap-2.5 rounded-xl border bg-surface px-[15px] text-left transition-colors hover:bg-neutral-weak ${
    open ? "border-2 border-brand px-[14px]" : "border-stroke"
  }`;

function Slider({
  name,
  value,
  min,
  max,
  step,
  onChange,
  left,
  right,
  format = (v) => String(v),
}: {
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  left: string;
  right: string;
  format?: (v: number) => string;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex justify-between text-xs font-medium leading-4 text-strong">
        <label htmlFor={`s-${name}`}>{name}</label>
        <span className="tabular-nums">{format(value)}</span>
      </div>
      <input
        id={`s-${name}`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range mt-1.5"
        style={{ "--fill": `${fill}%` } as React.CSSProperties}
      />
      <div className="flex justify-between text-xs leading-[18px] text-soft">
        <span>{left}</span>
        <span>{right}</span>
      </div>
    </div>
  );
}

export function SettingsPanel({
  settings,
  onChange,
  presets,
  presetId,
  onPreset,
  onSavePreset,
  onReset,
  lastRun,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  presets: Preset[];
  presetId: string | null;
  onPreset: (id: string | null) => void;
  onSavePreset: () => void;
  onReset: () => void;
  lastRun: { tokens: number; ms: number; cost: number; toolCalls: number } | null;
}) {
  const model = playModels.find((m) => m.id === settings.model)!;
  const preset = presets.find((p) => p.id === presetId);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...settings, [k]: v });

  return (
    <Card className="flex min-w-0 flex-col px-6 pb-6 pt-[22px]">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium leading-6 text-strong">Settings</h2>
        <button type="button" onClick={onReset} className="text-xs font-medium text-brand hover:underline">
          Reset
        </button>
      </div>

      {/* Model */}
      <p className={`${label} mt-6`}>MODEL</p>
      <Popover
        width={324}
        wrapperClassName="relative"
        className="p-[7px]"
        trigger={(props, open) => (
          <button type="button" {...props} className={selectBox(open)}>
            <span className="size-2 rounded-[2px]" style={{ background: model.color }} />
            <span className="text-sm font-medium text-strong">{model.label}</span>
            {settings.model === "pro" && <span className="rounded-full bg-neutral-weak px-2 py-0.5 text-xs font-medium text-muted">Default</span>}
            <Icon icon={ArrowDown01Icon} size={16} className="ml-auto text-muted" />
          </button>
        )}
      >
        {(close) => (
          <>
            <div className="flex flex-col gap-0.5">
              {playModels.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={m.id === settings.model}
                  onClick={() => {
                    set("model", m.id as Settings["model"]);
                    close();
                  }}
                  className={`flex h-[50px] items-center gap-2.5 rounded-md px-3 text-left ${m.id === settings.model ? "bg-neutral-soft" : "hover:bg-neutral-weak"}`}
                >
                  <span className="flex-1">
                    <span className="flex items-center gap-2 text-sm text-strong">
                      <span className="size-2 rounded-[2px]" style={{ background: m.color }} />
                      {m.label}
                    </span>
                    <span className="block pl-4 text-xs text-muted">{m.meta}</span>
                  </span>
                  {m.id === settings.model && <Icon icon={Tick02Icon} size={18} className="text-brand" />}
                </button>
              ))}
            </div>
            <div className="-mx-[7px] my-[7px] h-px bg-stroke-soft" />
            <p className="px-2 pb-1 text-xs font-medium text-soft">NOT AVAILABLE</p>
            {unavailableModels.map((m) => (
              <div key={m.id} className="flex items-center gap-2.5 px-3 py-1.5">
                <span className="flex-1">
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <span className="size-2 rounded-[2px] bg-disabled" />
                    {m.label}
                  </span>
                  <span className="ml-4 mt-0.5 inline-block rounded-full bg-neutral-weak px-2 py-0.5 text-xs font-medium text-muted">{m.badge}</span>
                </span>
                <Link href={`/models?${m.id === "mini" ? "enable" : "request"}=${m.id}`} className="text-xs font-medium text-brand hover:underline">
                  {m.action}
                </Link>
              </div>
            ))}
          </>
        )}
      </Popover>

      {/* Preset */}
      <p className={`${label} mt-[23px]`}>AGENT PRESET</p>
      <Popover
        width={324}
        className="p-[7px]"
        trigger={(props, open) => {
          const st = presetStyle[preset?.agent ?? "custom"];
          return (
            <button type="button" {...props} className={selectBox(open)}>
              {preset ? (
                <span className={`flex size-6 items-center justify-center rounded-full ${st.tile}`}>
                  <Icon icon={st.icon} size={13} />
                </span>
              ) : (
                <Icon icon={BlockedIcon} size={18} className="text-muted" />
              )}
              <span className="truncate text-sm font-medium text-strong">{preset?.name ?? "No preset"}</span>
              <Icon icon={ArrowDown01Icon} size={16} className="ml-auto text-muted" />
            </button>
          );
        }}
      >
        {(close) => (
          <>
            <button
              type="button"
              role="menuitemradio"
              aria-checked={presetId === null}
              onClick={() => {
                onPreset(null);
                close();
              }}
              className={`flex h-10 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm text-strong ${presetId === null ? "bg-neutral-soft" : "hover:bg-neutral-weak"}`}
            >
              <span className="flex size-[26px] items-center justify-center rounded-full bg-neutral-weak text-muted">
                <Icon icon={BlockedIcon} size={14} />
              </span>
              No preset
            </button>
            {presets.map((p) => {
              const st = presetStyle[p.agent ?? "custom"];
              const m = playModels.find((x) => x.id === p.settings.model)!;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={p.id === presetId}
                  onClick={() => {
                    onPreset(p.id);
                    close();
                  }}
                  className={`mt-0.5 flex h-[50px] w-full items-center gap-2.5 rounded-md px-3 text-left ${p.id === presetId ? "bg-neutral-soft" : "hover:bg-neutral-weak"}`}
                >
                  <span className={`flex size-[26px] items-center justify-center rounded-full ${st.tile}`}>
                    <Icon icon={st.icon} size={14} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-strong">{p.name}</span>
                    <span className="block text-xs text-muted">
                      {m.label} · temp {p.settings.temperature}
                    </span>
                  </span>
                  {p.id === presetId && <Icon icon={Tick02Icon} size={18} className="text-brand" />}
                </button>
              );
            })}
            <div className="-mx-[7px] my-[7px] h-px bg-stroke-soft" />
            <button
              type="button"
              onClick={() => {
                close();
                onSavePreset();
              }}
              className="flex h-10 w-full items-center gap-2.5 rounded-md px-3 text-left text-xs font-medium text-brand hover:bg-brand-subtle"
            >
              <Icon icon={Add01Icon} size={16} />
              Save current settings as preset
            </button>
          </>
        )}
      </Popover>

      <div className="mt-5 flex flex-col gap-3">
        <Slider name="Temperature" value={settings.temperature} min={0} max={2} step={0.1} onChange={(v) => set("temperature", v)} left="Precise" right="Creative" />
        <Slider
          name="Max output tokens"
          value={settings.maxTokens}
          min={1}
          max={16384}
          step={1}
          onChange={(v) => set("maxTokens", v)}
          left="1"
          right="16,384"
          format={(v) => v.toLocaleString("en-US")}
        />
        <Slider name="Top P" value={settings.topP} min={0} max={1} step={0.05} onChange={(v) => set("topP", v)} left="0" right="1" format={(v) => v.toFixed(2).replace(/0$/, "")} />
      </div>

      <p className={`${label} mt-4`}>RESPONSE FORMAT</p>
      <div role="radiogroup" className="grid h-10 grid-cols-2 rounded-full bg-neutral-weak p-1">
        {(["text", "json"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={settings.format === f}
            onClick={() => set("format", f)}
            className={`rounded-full text-xs transition-colors ${settings.format === f ? "bg-surface font-medium text-strong" : "text-muted hover:text-strong"}`}
          >
            {f === "text" ? "Text" : "JSON"}
          </button>
        ))}
      </div>

      <p className={`${label} mt-4`}>TOOLS</p>
      <div className="flex flex-col gap-2.5">
        {tools.map((t) => (
          <div key={t.id} className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-full bg-neutral-weak text-strong">
              <Icon icon={toolIcons[t.id]} size={16} />
            </span>
            <span className="flex-1">
              <span className="block text-xs font-medium text-strong">{t.label}</span>
              <span className="block text-xs text-muted">{t.desc}</span>
            </span>
            <Toggle checked={settings.tools[t.id]} onChange={(v) => set("tools", { ...settings.tools, [t.id]: v })} label={t.label} />
          </div>
        ))}
      </div>

      <div className="mt-auto border-t border-stroke-soft pt-4">
        <p className={label}>LAST RUN</p>
        <div className="rounded-xl bg-neutral-weak px-4 py-3.5">
          {lastRun ? (
            <>
              <dl className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["Tokens", lastRun.tokens.toLocaleString("en-US")],
                    ["Latency", `${lastRun.ms} ms`],
                    ["Cost", `$${lastRun.cost.toFixed(4)}`],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs text-muted">{k}</dt>
                    <dd className="text-lg font-medium leading-7 text-strong">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-xs text-muted">
                {model.label}
                {Object.entries(settings.tools)
                  .filter(([, on]) => on)
                  .map(([k]) => ` · ${k}`)
                  .join("")}
                {lastRun.toolCalls ? ` · ${lastRun.toolCalls} tool call` : ""}
              </p>
            </>
          ) : (
            <p className="py-3 text-xs text-muted">Run a message to see tokens, latency and cost.</p>
          )}
        </div>
      </div>
    </Card>
  );
}
