"use client";

import { Copy01Icon, Key01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { Checkbox, Modal } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/primitives";
import { FieldLabel, inputBox, ModalFooter, ModalHeader, Select } from "@/components/usage/UsageModals";
import { playModels, type Settings } from "@/data/playground";
import { apiKeys } from "@/data/usage";

/* ------------------------------------------------------------------ */
/* View code                                                           */
/* ------------------------------------------------------------------ */

type Lang = "curl" | "python" | "js";

function buildCode(lang: Lang, s: Settings, system: string, lastUser: string, keyName: string) {
  const model = playModels.find((m) => m.id === s.model)!.apiId;
  const tools = Object.entries(s.tools).filter(([, on]) => on).map(([k]) => `"${k}"`);
  const sys = system.length > 40 ? `${system.slice(0, 40)}…` : system;
  const env = keyName.toUpperCase().replace(/[^A-Z]+/g, "_");
  if (lang === "python")
    return `import os
from orbit import Orbit

client = Orbit(api_key=os.environ["ORBIT_${env}_KEY"])

response = client.chat.create(
    model="${model}",
    temperature=${s.temperature},
    max_tokens=${s.maxTokens},
    tools=[${tools.join(", ")}],
    messages=[
        {"role": "system", "content": "${sys}"},
        {"role": "user", "content": "${lastUser}"},
    ],
)
print(response.output_text)`;
  if (lang === "js")
    return `import Orbit from "orbit-ai";

const client = new Orbit({ apiKey: process.env.ORBIT_${env}_KEY });

const response = await client.chat.create({
  model: "${model}",
  temperature: ${s.temperature},
  max_tokens: ${s.maxTokens},
  tools: [${tools.join(", ")}],
  messages: [
    { role: "system", content: "${sys}" },
    { role: "user", content: "${lastUser}" },
  ],
});
console.log(response.output_text);`;
  return `curl https://api.orbit.ai/v1/chat \\
  -H "Authorization: Bearer $ORBIT_${env}_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${model}",
    "temperature": ${s.temperature},
    "max_tokens": ${s.maxTokens},
    "tools": [${tools.join(", ")}],
    "messages": [
      {"role": "system", "content": "${sys}"},
      {"role": "user", "content": "${lastUser}"}
    ]
  }'`;
}

export function ViewCodeModal({
  open,
  onClose,
  settings,
  system,
  lastUser,
}: {
  open: boolean;
  onClose: () => void;
  settings: Settings;
  system: string;
  lastUser: string;
}) {
  return (
    <Modal open={open} onClose={onClose} label="View code" className="max-w-[680px] rounded-card">
      <ViewCodeBody onClose={onClose} settings={settings} system={system} lastUser={lastUser} />
    </Modal>
  );
}

function ViewCodeBody({ onClose, settings, system, lastUser }: { onClose: () => void; settings: Settings; system: string; lastUser: string }) {
  const [lang, setLang] = useState<Lang>("python");
  const [key, setKey] = useState("prod");
  const [copied, setCopied] = useState(false);
  const keyName = apiKeys.find((k) => k.id === key)!.name;
  const code = buildCode(lang, settings, system, lastUser, keyName);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* abaikan */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <>
      <ModalHeader title="View code" subtitle="A request with your current settings" onClose={onClose} />
      <div role="tablist" className="flex gap-6 border-b border-stroke-soft px-[27px]">
        {(
          [
            ["curl", "cURL"],
            ["python", "Python"],
            ["js", "JavaScript"],
          ] as const
        ).map(([id, l]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={lang === id}
            onClick={() => setLang(id)}
            className={`-mb-px border-b-2 py-3 text-sm ${lang === id ? "border-contrast font-medium text-strong" : "border-transparent text-muted hover:text-strong"}`}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="px-[27px] py-6">
        <div className="on-dark relative rounded-xl bg-contrast">
          <button
            type="button"
            onClick={copy}
            className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-[#23282e] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#3b4551]"
          >
            <Icon icon={copied ? Tick02Icon : Copy01Icon} size={14} />
            {copied ? "Copied" : "Copy"}
          </button>
          <pre className="max-h-[320px] overflow-auto p-5 pr-24 font-mono text-xs leading-5 text-[#c9d0d8]">
            {code.split("\n").map((line, i) => (
              <div key={i} className={/^(client|const client)/.test(line) ? "text-lime" : /^(from|import|print|console)/.test(line) ? "text-[#b2bcc7]" : ""}>
                {line || " "}
              </div>
            ))}
          </pre>
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-stroke-soft px-[27px] py-[19px]">
        <Select
          label="API key"
          value={key}
          onChange={setKey}
          options={apiKeys.filter((k) => !k.revoked).map((k) => ({ value: k.id, label: `Key: ${k.name}` }))}
          className="h-11 w-64 rounded-full"
          prefix={<Icon icon={Key01Icon} size={16} className="mr-2 text-strong" />}
        />
        <button type="button" onClick={onClose} className="ml-auto h-11 rounded-full border border-stroke px-8 text-sm font-medium text-strong hover:bg-neutral-weak">
          Close
        </button>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Save preset                                                         */
/* ------------------------------------------------------------------ */

export function SavePresetModal({
  open,
  onClose,
  settings,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  settings: Settings;
  onSave: (name: string, description: string, applyLive: boolean) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} label="Save as preset" className="max-w-[480px] rounded-card">
      <SavePresetBody onClose={onClose} settings={settings} onSave={onSave} />
    </Modal>
  );
}

function SavePresetBody({
  onClose,
  settings,
  onSave,
}: {
  onClose: () => void;
  settings: Settings;
  onSave: (name: string, description: string, applyLive: boolean) => void;
}) {
  const [name, setName] = useState("Support · refund replies");
  const [desc, setDesc] = useState("");
  const [applyLive, setApplyLive] = useState(false);
  const model = playModels.find((m) => m.id === settings.model)!;
  const enabledTools = Object.entries(settings.tools).filter(([, on]) => on).map(([k]) => k);
  return (
    <>
      <ModalHeader title="Save as preset" subtitle="Reuse these settings in Playground or an agent" onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <FieldLabel htmlFor="preset-name">PRESET NAME</FieldLabel>
        <div className={`${inputBox} h-11`}>
          <input id="preset-name" data-autofocus value={name} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none" />
        </div>
        <FieldLabel htmlFor="preset-desc">
          <span className="mt-4 block">DESCRIPTION</span>
        </FieldLabel>
        <textarea
          id="preset-desc"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          rows={2}
          placeholder="Short, factual replies for billing questions. Hands off to a human when unsure."
          className="block w-full resize-none rounded-xl border border-stroke px-[15px] py-2.5 text-xs leading-[18px] text-strong outline-none placeholder:text-soft focus:border-brand"
        />
        <p className="mb-2 mt-4 text-xs font-medium text-soft">INCLUDES</p>
        <dl className="grid grid-cols-[auto_1fr_auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-neutral-weak px-4 py-3 text-xs">
          <dt className="text-muted">Model</dt>
          <dd className="font-medium text-strong">{model.label}</dd>
          <dt className="text-muted">Temperature</dt>
          <dd className="font-medium text-strong">{settings.temperature}</dd>
          <dt className="text-muted">Max tokens</dt>
          <dd className="font-medium text-strong">{settings.maxTokens.toLocaleString("en-US")}</dd>
          <dt className="text-muted">Tools</dt>
          <dd className="truncate font-medium text-strong">{enabledTools.join(", ") || "None"}</dd>
        </dl>
        <button type="button" role="checkbox" aria-checked={applyLive} onClick={() => setApplyLive((v) => !v)} className="mt-4 flex items-start gap-2.5 text-left">
          <Checkbox checked={applyLive} color="var(--color-brand)" />
          <span>
            <span className="block text-xs text-strong">Also apply to Support Agent in Production</span>
            <span className="mt-1 block text-xs text-muted">Changes what live customers receive. Off by default.</span>
          </span>
        </button>
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel="Save preset"
        disabled={!name.trim()}
        onSubmit={() => {
          onSave(name.trim(), desc.trim(), applyLive);
          onClose();
        }}
      />
    </>
  );
}
