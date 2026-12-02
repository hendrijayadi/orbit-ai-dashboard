"use client";

import { Delete02Icon, SourceCodeIcon, FloppyDiskIcon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState } from "react";
import { FadeIn } from "@/components/ui/motion";
import { Popover } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/primitives";
import {
  DEFAULT_SYSTEM,
  EMAIL_REPLY,
  initialMessages,
  initialPresets,
  kbCall,
  mockReply,
  playModels,
  type Message,
  type Preset,
  type Settings,
} from "@/data/playground";
import { Conversation } from "./Conversation";
import { SavePresetModal, ViewCodeModal } from "./PlaygroundModals";
import { SettingsPanel } from "./SettingsPanel";

const outlineBtn =
  "flex h-11 items-center gap-2 rounded-full border border-stroke bg-surface px-[18px] text-sm font-medium text-strong transition-colors hover:bg-neutral-weak";

let uid = 100;
const nextId = () => `m${uid++}`;

export function PlaygroundView() {
  const [presets, setPresets] = useState<Preset[]>(initialPresets);
  const [presetId, setPresetId] = useState<string | null>("support");
  const [settings, setSettings] = useState<Settings>(initialPresets[0].settings);
  const [system, setSystem] = useState(DEFAULT_SYSTEM);
  const [title, setTitle] = useState("Untitled session");
  const [messages, setMessages] = useState<Message[]>(() => [
    ...initialMessages,
    { id: "m4", role: "assistant", model: "pro", text: "", status: "streaming" },
  ]);
  const [modal, setModal] = useState<null | "code" | "preset">(null);
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const targets = useRef<Record<string, string>>({ m4: EMAIL_REPLY });
  const sentCount = useRef(0);

  const streaming = messages.find((m) => m.role === "assistant" && m.status === "streaming");

  // Simulasi streaming: tambah beberapa karakter setiap 30 ms
  useEffect(() => {
    if (!streaming) return;
    const id = setInterval(() => {
      setMessages((list) =>
        list.map((m) => {
          if (m.id !== streaming.id || m.role !== "assistant") return m;
          const full = targets.current[m.id] ?? "";
          const text = full.slice(0, m.text.length + 6);
          if (text.length < full.length) return { ...m, text };
          const tokensOut = Math.round(full.length / 4);
          return {
            ...m,
            text: full,
            status: "done",
            tokensIn: 1100 + Math.round(system.length / 4),
            tokensOut,
            ms: m.model === "fast" ? 290 + tokensOut : 520 + tokensOut * 2,
            cost: +(((1100 + tokensOut) / 1000) * (m.model === "fast" ? 0.0007 : 0.0013)).toFixed(4),
          };
        }),
      );
    }, 30);
    return () => clearInterval(id);
  }, [streaming, system.length]);

  // Hitung mundur untuk tombol "Retry in N s"
  useEffect(() => {
    if (retryAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [retryAt]);
  const retryIn = retryAt ? Math.max(0, Math.ceil((retryAt - now) / 1000)) : 0;

  const startReply = (id: string, model: Settings["model"], text: string, withTool: boolean) => {
    targets.current[id] = text;
    return { id, role: "assistant" as const, model, text: "", status: "streaming" as const, tool: withTool ? kbCall : undefined };
  };

  const send = (text: string) => {
    sentCount.current += 1;
    const user: Message = { id: nextId(), role: "user", text };
    const id = nextId();
    // Pesan kedua yang dikirim mensimulasikan batas rate limit (demo keadaan error)
    if (sentCount.current === 2 && settings.model === "pro") {
      setRetryAt(Date.now() + 12000);
      setNow(Date.now());
      setMessages((l) => [...l, user, { id, role: "assistant", model: settings.model, text: "", status: "rate_limited" }]);
      targets.current[id] = mockReply(text);
      return;
    }
    setMessages((l) => [...l, user, startReply(id, settings.model, mockReply(text), settings.tools.knowledge_base)]);
  };

  const restream = (id: string, model?: Settings["model"]) =>
    setMessages((l) =>
      l.map((m) => (m.id === id && m.role === "assistant" ? { ...m, model: model ?? m.model, text: "", status: "streaming" } : m)),
    );

  const stop = () =>
    setMessages((l) =>
      l.map((m) =>
        m.role === "assistant" && m.status === "streaming"
          ? { ...m, status: "stopped", tokensIn: 1180, tokensOut: Math.round(m.text.length / 4), ms: 400, cost: 0.0012 }
          : m,
      ),
    );

  const applyPreset = (id: string | null) => {
    setPresetId(id);
    const p = presets.find((x) => x.id === id);
    if (p) setSettings(p.settings);
  };

  const lastDone = [...messages].reverse().find((m) => m.role === "assistant" && (m.status === "done" || m.status === "stopped"));
  const lastRun =
    lastDone && lastDone.role === "assistant"
      ? { tokens: (lastDone.tokensIn ?? 0) + (lastDone.tokensOut ?? 0), ms: lastDone.ms ?? 0, cost: lastDone.cost ?? 0, toolCalls: lastDone.tool ? 1 : 0 }
      : null;
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.text ?? "Hello";
  const model = playModels.find((m) => m.id === settings.model)!;

  return (
    <>
      <FadeIn index={0}>
        <header className="relative z-20 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-[28px] font-medium leading-9 tracking-[-0.32px] sm:text-[32px] sm:leading-10">Playground</h1>
            <p className="mt-0.5 text-sm leading-[22px] text-muted">Test prompts and settings before you ship them to an agent</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Popover
              align="end"
              width={300}
              role="dialog"
              trigger={(props) => (
                <button type="button" {...props} className={outlineBtn}>
                  <Icon icon={Delete02Icon} size={18} />
                  Clear
                </button>
              )}
            >
              {(close) => (
                <div className="p-4">
                  <p className="text-base font-medium text-strong">Clear this session?</p>
                  <p className="mt-1 text-xs leading-[18px] text-muted">
                    Removes all {messages.length} messages. Your settings and system prompt stay.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button type="button" onClick={close} className="h-10 rounded-full border border-stroke text-xs font-medium text-strong hover:bg-neutral-weak">
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={messages.length === 0}
                      onClick={() => {
                        setMessages([]);
                        setRetryAt(null);
                        close();
                      }}
                      className="h-10 rounded-full bg-red text-xs font-medium text-on-color transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      Clear messages
                    </button>
                  </div>
                </div>
              )}
            </Popover>
            <button type="button" onClick={() => setModal("code")} className={outlineBtn}>
              <Icon icon={SourceCodeIcon} size={18} />
              View code
            </button>
            <button
              type="button"
              onClick={() => setModal("preset")}
              className="flex h-11 items-center gap-2 rounded-full bg-contrast px-[18px] text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              <Icon icon={FloppyDiskIcon} size={18} />
              Save preset
            </button>
          </div>
        </header>
      </FadeIn>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <FadeIn index={1} className="min-w-0">
          <Conversation
            title={title}
            onTitle={setTitle}
            system={system}
            onSystem={setSystem}
            messages={messages}
            modelLabel={model.label}
            busy={!!streaming}
            onSend={send}
            onStop={stop}
            onRegenerate={(id) => restream(id)}
            onRetry={(id) => {
              setRetryAt(null);
              restream(id);
            }}
            onFallback={(id) => {
              setRetryAt(null);
              setSettings((s) => ({ ...s, model: "fast" }));
              setPresetId(null);
              restream(id, "fast");
            }}
            retryIn={retryIn}
          />
        </FadeIn>
        <FadeIn index={2} className="relative z-10 min-w-0">
          <SettingsPanel
            settings={settings}
            onChange={(s) => {
              setSettings(s);
              setPresetId(null);
            }}
            presets={presets}
            presetId={presetId}
            onPreset={applyPreset}
            onSavePreset={() => setModal("preset")}
            onReset={() => applyPreset("support")}
            lastRun={lastRun}
          />
        </FadeIn>
      </div>

      <ViewCodeModal open={modal === "code"} onClose={() => setModal(null)} settings={settings} system={system} lastUser={lastUser} />
      <SavePresetModal
        open={modal === "preset"}
        onClose={() => setModal(null)}
        settings={settings}
        onSave={(name) => {
          const id = `p${Date.now()}`;
          setPresets((p) => [...p, { id, name, settings }]);
          setPresetId(id);
        }}
      />
    </>
  );
}
