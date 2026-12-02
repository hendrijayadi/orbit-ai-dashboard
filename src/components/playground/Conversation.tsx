"use client";

import {
  Alert02Icon,
  Attachment01Icon,
  Clock01Icon,
  Copy01Icon,
  CodeIcon,
  Edit02Icon,
  File02Icon,
  Message01Icon,
  RepeatIcon,
  SparklesIcon,
  StopIcon,
  ThumbsUpIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState } from "react";
import { Popover } from "@/components/ui/overlay";
import { Card, Icon } from "@/components/ui/primitives";
import { playModels, type Message, type ToolCall } from "@/data/playground";

const iconBtn = "flex size-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-neutral-weak hover:text-strong";

function ToolChip({ call }: { call: ToolCall }) {
  return (
    <Popover
      width={440}
      role="dialog"
      wrapperClassName="relative inline-block"
      trigger={(props) => (
        <button
          type="button"
          {...props}
          className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-brand-weak px-2.5 py-1 text-xs text-brand transition-colors hover:opacity-85"
        >
          <Icon icon={Message01Icon} size={13} />
          {call.name} · {call.results} results · {call.ms} ms
        </button>
      )}
    >
      {() => (
        <div className="p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-weak text-brand">
              <Icon icon={Message01Icon} size={18} />
            </span>
            <div>
              <p className="text-sm font-medium text-strong">{call.name}</p>
              <p className="text-xs text-muted">
                {call.results} results · {call.ms} ms
              </p>
            </div>
          </div>
          <p className="mb-1.5 mt-4 text-xs font-medium text-soft">QUERY</p>
          <p className="rounded-lg bg-neutral-weak px-3 py-2.5 text-xs text-strong">{call.query}</p>
          <p className="mb-1 mt-4 text-xs font-medium text-soft">RESULTS</p>
          <ul className="flex flex-col">
            {call.hits.map((h) => (
              <li key={h.title} className="flex items-center gap-2.5 py-1.5 text-xs text-strong">
                <Icon icon={File02Icon} size={16} className="text-muted" />
                <span className="flex-1">{h.title}</span>
                <span className="font-medium text-muted">Match {h.score.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Popover>
  );
}

function AssistantMessage({
  m,
  onStop,
  onRegenerate,
  onRetry,
  onFallback,
  retryIn,
}: {
  m: Extract<Message, { role: "assistant" }>;
  onStop: () => void;
  onRegenerate: () => void;
  onRetry: () => void;
  onFallback: () => void;
  retryIn: number;
}) {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const model = playModels.find((x) => x.id === m.model)!;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(m.text);
    } catch {
      /* clipboard tidak tersedia */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-on-color">
        <Icon icon={SparklesIcon} size={14} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="pt-1 text-sm font-medium leading-5 text-strong">{model.label}</p>
        <div className="mt-3">
          {m.tool && <ToolChip call={m.tool} />}
          {m.status === "rate_limited" ? (
            <div className="rounded-xl bg-danger-weak p-4">
              <p className="flex items-center gap-2 text-sm font-medium text-danger">
                <Icon icon={Alert02Icon} size={18} className="text-red" />
                Rate limit reached for {model.label}
              </p>
              <p className="mt-1 pl-[26px] text-xs leading-[18px] text-danger">
                This workspace used its 3,000 requests per minute. Retry in a few seconds or run this message on the fallback model.
              </p>
              <div className="mt-3 flex flex-wrap gap-2 pl-[26px]">
                <button
                  type="button"
                  disabled={retryIn > 0}
                  onClick={onRetry}
                  className="flex h-9 items-center gap-1.5 rounded-full border border-stroke bg-surface px-3.5 text-xs font-medium text-strong hover:bg-neutral-weak disabled:cursor-not-allowed"
                >
                  <Icon icon={Clock01Icon} size={15} />
                  {retryIn > 0 ? `Retry in ${retryIn} s` : "Retry now"}
                </button>
                <button type="button" onClick={onFallback} className="h-9 rounded-full bg-contrast px-4 text-xs font-medium text-white">
                  Run on Orbit Fast
                </button>
              </div>
            </div>
          ) : (
            <div className="whitespace-pre-line text-[15px] leading-[22px] text-strong">
              {m.text}
              {m.status === "streaming" && <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-brand" />}
            </div>
          )}
          {m.status === "streaming" && (
            <div className="mt-3 flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-xs font-medium text-brand">
                <span className="size-1.5 animate-pulse rounded-full bg-brand" />
                Generating…
              </span>
              <button type="button" onClick={onStop} className="flex h-7 items-center gap-1.5 rounded-full border border-stroke px-3 text-xs font-medium text-strong hover:bg-neutral-weak">
                <Icon icon={StopIcon} size={13} />
                Stop
              </button>
            </div>
          )}
          {(m.status === "done" || m.status === "stopped") && (
            <div className="mt-2.5 flex items-center gap-2 text-xs text-muted">
              <span>
                {m.tokensIn?.toLocaleString("en-US")} → {m.tokensOut?.toLocaleString("en-US")} tokens · {m.ms} ms · ${m.cost?.toFixed(4)}
                {m.status === "stopped" && " · stopped"}
              </span>
              <span className="ml-auto flex gap-0.5">
                <button type="button" aria-label="Good response" aria-pressed={liked} onClick={() => setLiked((v) => !v)} className={`${iconBtn} ${liked ? "text-brand" : ""}`}>
                  <Icon icon={ThumbsUpIcon} size={16} />
                </button>
                <button type="button" aria-label="Regenerate" onClick={onRegenerate} className={iconBtn}>
                  <Icon icon={RepeatIcon} size={16} />
                </button>
                <button type="button" aria-label="Copy response" onClick={copy} className={iconBtn}>
                  <Icon icon={copied ? Tick02Icon : Copy01Icon} size={16} className={copied ? "text-emerald" : ""} />
                </button>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Conversation({
  title,
  onTitle,
  system,
  onSystem,
  messages,
  modelLabel,
  busy,
  onSend,
  onStop,
  onRegenerate,
  onRetry,
  onFallback,
  retryIn,
}: {
  title: string;
  onTitle: (v: string) => void;
  system: string;
  onSystem: (v: string) => void;
  messages: Message[];
  modelLabel: string;
  busy: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  onRegenerate: (id: string) => void;
  onRetry: (id: string) => void;
  onFallback: (id: string) => void;
  retryIn: number;
}) {
  const [editingSystem, setEditingSystem] = useState(false);
  const [draftSystem, setDraftSystem] = useState(system);
  const [editingTitle, setEditingTitle] = useState(false);
  const [input, setInput] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = () => {
    const t = input.trim();
    if (!t || busy) return;
    onSend(t);
    setInput("");
  };

  return (
    <Card className="flex h-full min-h-[640px] min-w-0 flex-col px-6 pb-6 pt-[22px] xl:h-[calc(100vh-140px)] xl:max-h-[896px]">
      <div className="flex items-center gap-2">
        {editingTitle ? (
          <input
            autoFocus
            defaultValue={title}
            onBlur={(e) => {
              onTitle(e.target.value.trim() || "Untitled session");
              setEditingTitle(false);
            }}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            className="min-w-0 rounded-md border border-brand px-2 text-lg font-medium text-strong outline-none"
            aria-label="Session name"
          />
        ) : (
          <button type="button" onClick={() => setEditingTitle(true)} className="flex items-center gap-2 text-lg font-medium leading-6 text-strong">
            {title}
            <Icon icon={Edit02Icon} size={16} className="text-soft" />
          </button>
        )}
        <span className="ml-auto rounded-full bg-neutral-weak px-2 py-0.5 text-xs font-medium text-muted">Draft</span>
      </div>

      {/* System prompt */}
      <div
        className={`mt-[18px] rounded-xl px-4 py-3 transition-colors ${
          editingSystem ? "border-2 border-brand bg-surface px-[14px] py-[10px]" : "bg-neutral-weak"
        }`}
      >
        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="text-soft">SYSTEM</span>
          {editingSystem ? (
            <>
              <span className="ml-auto text-muted">{Math.ceil(draftSystem.length / 4)} tokens</span>
              <button
                type="button"
                onClick={() => {
                  setDraftSystem(system);
                  setEditingSystem(false);
                }}
                className="text-muted hover:text-strong"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onSystem(draftSystem);
                  setEditingSystem(false);
                }}
                className="rounded-full bg-contrast px-3 py-1 text-white"
              >
                Save
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftSystem(system);
                setEditingSystem(true);
              }}
              className="ml-auto text-brand hover:underline"
            >
              Edit
            </button>
          )}
        </div>
        {editingSystem ? (
          <textarea
            autoFocus
            value={draftSystem}
            onChange={(e) => setDraftSystem(e.target.value)}
            rows={4}
            aria-label="System prompt"
            className="mt-1.5 w-full resize-none bg-transparent text-xs leading-[18px] text-strong outline-none"
          />
        ) : (
          <p className="mt-1.5 min-h-[54px] text-xs leading-[18px] text-strong">{system}</p>
        )}
      </div>

      {/* Pesan */}
      <div ref={scroller} className="-mx-2 mt-6 min-h-0 flex-1 overflow-y-auto px-2" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-brand-weak text-brand">
              <Icon icon={SparklesIcon} size={22} />
            </span>
            <p className="mt-4 text-base font-medium text-strong">Start a new conversation</p>
            <p className="mt-1 text-xs text-muted">Send a message to test your prompt and settings.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6 pb-2">
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end">
                  <p className="max-w-[70%] whitespace-pre-line rounded-xl bg-contrast px-4 py-2.5 text-[15px] leading-[22px] text-white">
                    {m.text}
                  </p>
                </div>
              ) : (
                <AssistantMessage
                  key={m.id}
                  m={m}
                  onStop={onStop}
                  onRegenerate={() => onRegenerate(m.id)}
                  onRetry={() => onRetry(m.id)}
                  onFallback={() => onFallback(m.id)}
                  retryIn={retryIn}
                />
              ),
            )}
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="mt-4 rounded-xl border border-stroke px-4 pb-2.5 pt-3 transition-colors focus-within:border-brand">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey || !e.shiftKey)) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
          placeholder={`Message ${modelLabel}…`}
          aria-label="Message"
          className="block max-h-32 min-h-[26px] w-full resize-none bg-transparent text-sm leading-[22px] text-strong outline-none placeholder:text-soft"
        />
        <div className="mt-2 flex items-center gap-3">
          <button type="button" aria-label="Attach file" className={iconBtn}>
            <Icon icon={Attachment01Icon} size={18} />
          </button>
          <button type="button" aria-label="Insert variable" className={iconBtn}>
            <Icon icon={CodeIcon} size={18} />
          </button>
          <span className="hidden text-xs text-soft sm:inline">Shift + Enter for a new line</span>
          <button
            type="button"
            onClick={send}
            disabled={!input.trim() || busy}
            className="ml-auto flex h-9 items-center gap-3 rounded-full bg-contrast px-4 text-sm font-medium text-white transition-[background-color,transform] active:scale-95 disabled:bg-disabled"
          >
            Run
            <span className="text-xs text-white/60">⌘↵</span>
          </button>
        </div>
      </div>
    </Card>
  );
}
