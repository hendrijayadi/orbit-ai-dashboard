"use client";

import {
  Add01Icon,
  Alert02Icon,
  ChartColumnIcon,
  Copy01Icon,
  Edit02Icon,
  GridIcon,
  Key01Icon,
  MoreHorizontalIcon,
  RepeatIcon,
  Shield01Icon,
  Tick02Icon,
  BlockedIcon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { FadeIn, RevealX } from "@/components/ui/motion";
import { Checkbox, MenuDivider, MenuItem, Modal, Popover, Toggle } from "@/components/ui/overlay";
import { Card, CardHeader, Icon } from "@/components/ui/primitives";
import { Toast, useToast } from "@/components/ui/toast";
import { FieldLabel, inputBox, ModalFooter, ModalHeader, Select } from "@/components/usage/UsageModals";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Env = "Production" | "Staging";
type ModelKey = "pro" | "fast" | "vision";
type ApiKey = {
  id: string;
  name: string;
  suffix: string;
  env: Env;
  models: ModelKey[];
  created: string;
  lastUsed: string;
  requests: number; // per 7 hari
  status: "active" | "expiring" | "revoked";
  expiresIn?: string;
};

const modelMeta: Record<ModelKey, { label: string; color: string }> = {
  pro: { label: "Orbit Pro", color: "var(--color-brand)" },
  fast: { label: "Orbit Fast", color: "var(--color-lime)" },
  vision: { label: "Orbit Vision", color: "var(--color-contrast)" },
};
const ALL: ModelKey[] = ["pro", "fast", "vision"];

const initialKeys: ApiKey[] = [
  { id: "key_prod2", name: "Production backend", suffix: "9f2a", env: "Production", models: ALL, created: "Nov 3", lastUsed: "Just now", requests: 9000, status: "active" },
  { id: "key_prod1", name: "Production backend (previous)", suffix: "51c7", env: "Production", models: ALL, created: "Aug 4", lastUsed: "5 h ago", requests: 303000, status: "expiring", expiresIn: "19 h" },
  { id: "key_widget", name: "Support widget", suffix: "4c81", env: "Production", models: ["pro", "fast"], created: "Jul 21", lastUsed: "2 min ago", requests: 121000, status: "active" },
  { id: "key_staging", name: "Staging", suffix: "77de", env: "Staging", models: ALL, created: "Jun 2", lastUsed: "1 h ago", requests: 49000, status: "active" },
  { id: "key_ci", name: "Old CI key", suffix: "01bb", env: "Staging", models: ["fast"], created: "Mar 10", lastUsed: "Oct 2", requests: 0, status: "revoked" },
];

const fmtK = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}K` : String(n));
const modelsLabel = (m: ModelKey[]) => (m.length === 3 ? "All models" : m.map((x) => modelMeta[x].label).join(", "));

/** Secret acak yang hanya ditampilkan sekali (demo). */
function newSecret() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return `sk-orb-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

/* ------------------------------------------------------------------ */
/* Halaman                                                             */
/* ------------------------------------------------------------------ */

export function ApiKeysView() {
  const [keys, setKeys] = useState(initialKeys);
  const [security, setSecurity] = useState({ rotate: false, allowlist: false, unused: true, leaked: true });
  const [modal, setModal] = useState<null | "create">(null);
  const [created, setCreated] = useState<{ key: ApiKey; secret: string } | null>(null);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const toast = useToast();

  const active = keys.filter((k) => k.status !== "revoked");
  const revokedCount = keys.length - active.length;
  const expiring = keys.find((k) => k.status === "expiring");

  // Gabungan per kelompok (kedua key production dihitung bersama)
  const groups = [
    { label: "Production backend", note: "Both production keys combined", req: keys.filter((k) => k.name.startsWith("Production backend") && k.status !== "revoked").reduce((s, k) => s + k.requests, 0), color: "var(--color-brand)" },
    { label: "Support widget", note: "Orbit Pro and Orbit Fast only", req: keys.find((k) => k.id === "key_widget")?.status === "revoked" ? 0 : 121000, color: "var(--color-lime)" },
    { label: "Staging", note: "All models", req: keys.find((k) => k.id === "key_staging")?.status === "revoked" ? 0 : 49000, color: "var(--color-contrast)" },
  ];
  const total = groups.reduce((s, g) => s + g.req, 0) || 1;

  const create = (k: Omit<ApiKey, "id" | "suffix" | "created" | "lastUsed" | "requests" | "status">) => {
    const secret = newSecret();
    const key: ApiKey = { ...k, id: `key_${Date.now()}`, suffix: secret.slice(-4), created: "Just now", lastUsed: "Never", requests: 0, status: "active" };
    setKeys((list) => [key, ...list]);
    setCreated({ key, secret });
  };

  const rotate = (k: ApiKey) => {
    const secret = newSecret();
    const fresh: ApiKey = { ...k, id: `key_${Date.now()}`, suffix: secret.slice(-4), created: "Just now", lastUsed: "Never", requests: 0, status: "active", expiresIn: undefined };
    setKeys((list) => [
      fresh,
      ...list.map((x) => (x.id === k.id ? { ...x, name: `${k.name} (previous)`, status: "expiring" as const, expiresIn: "24 h" } : x)),
    ]);
    setCreated({ key: fresh, secret });
  };

  const securityRows = [
    ["rotate", "Auto-rotate keys every 90 days", "New key is created, the old one expires after 24 h"],
    ["allowlist", "Restrict keys to an IP allowlist", "Requests from other IPs return 403"],
    ["unused", "Email me about unused keys", "When a key has no traffic for 30 days"],
    ["leaked", "Revoke keys found in public code", "We scan public repositories for leaked keys"],
  ] as const;

  return (
    <>
      <FadeIn index={0}>
        <header className="relative z-20 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-[28px] font-medium leading-9 tracking-[-0.32px] sm:text-[32px] sm:leading-10">API keys</h1>
            <p className="mt-0.5 text-sm leading-[22px] text-muted">Keys for Orbit AI. Treat them like passwords.</p>
          </div>
          <button
            type="button"
            onClick={() => setModal("create")}
            className="flex h-11 items-center gap-2 self-start rounded-full bg-contrast px-[18px] text-sm font-medium text-white hover:opacity-90 md:self-auto"
          >
            <Icon icon={Add01Icon} size={18} />
            Create key
          </button>
        </header>
      </FadeIn>

      <div className="mt-4 flex flex-col gap-4">
        <FadeIn index={1} className="relative z-10">
          <Card className="min-w-0 px-6 pb-4 pt-[22px]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-medium leading-6 text-strong">{keys.length} keys</h2>
                <p className="text-xs text-muted">
                  {active.length} active · {revokedCount} revoked
                </p>
              </div>
              {expiring && (
                <p className="flex items-center gap-2 rounded-full bg-warning-weak px-3 py-1.5 text-xs font-medium text-warning">
                  <Icon icon={Alert02Icon} size={15} className="text-orange" />
                  {expiring.name.replace(" (previous)", "")} key rotated. The previous key stops working in {expiring.expiresIn}.
                </p>
              )}
            </div>
            <div className="-mx-6 mt-5 overflow-x-auto px-6 xl:overflow-visible">
              <table className="w-full min-w-[880px] text-left text-xs">
                <thead className="border-b border-stroke-soft text-soft">
                  <tr>
                    {["NAME", "ENVIRONMENT", "MODELS", "CREATED", "LAST USED", "REQUESTS 7D", "STATUS", ""].map((h, i) => (
                      <th key={i} className={`pb-2 font-medium ${i === 5 ? "pr-6 text-right" : ""}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {keys.map((k) => {
                    const revoked = k.status === "revoked";
                    return (
                      <tr key={k.id} className="h-[60px] border-b border-stroke-soft last:border-0">
                        <td>
                          <span className="flex items-center gap-3">
                            <span className={`flex size-8 items-center justify-center rounded-full bg-neutral-weak ${revoked ? "text-soft" : "text-strong"}`}>
                              <Icon icon={Key01Icon} size={16} />
                            </span>
                            <span>
                              {renaming === k.id ? (
                                <input
                                  autoFocus
                                  aria-label="Key name"
                                  defaultValue={k.name}
                                  onBlur={(e) => {
                                    const v = e.target.value.trim();
                                    if (v) setKeys((l) => l.map((x) => (x.id === k.id ? { ...x, name: v } : x)));
                                    setRenaming(null);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                                    if (e.key === "Escape") setRenaming(null);
                                  }}
                                  className="rounded-md border border-brand px-1.5 text-sm font-medium text-strong outline-none"
                                />
                              ) : (
                                <span className={`block text-sm font-medium ${revoked ? "text-muted" : "text-strong"}`}>{k.name}</span>
                              )}
                              <span className="flex items-center gap-1.5 text-soft">
                                sk-orb-…{k.suffix}
                                {!revoked && (
                                  <button
                                    type="button"
                                    aria-label={`Copy masked key ${k.name}`}
                                    onClick={() => {
                                      navigator.clipboard?.writeText(`sk-orb-…${k.suffix}`).catch(() => {});
                                      toast.show("Masked key copied. The full key is only shown when it's created.");
                                    }}
                                    className="hover:text-muted"
                                  >
                                    <Icon icon={Copy01Icon} size={12} />
                                  </button>
                                )}
                              </span>
                            </span>
                          </span>
                        </td>
                        <td>
                          <span className={`rounded-full px-2 py-0.5 font-medium ${k.env === "Production" ? "bg-brand-weak text-brand" : "bg-neutral-weak text-muted"}`}>{k.env}</span>
                        </td>
                        <td className={revoked ? "text-soft" : "text-strong"}>{modelsLabel(k.models)}</td>
                        <td className="text-muted">{k.created}</td>
                        <td className="text-muted">{k.lastUsed}</td>
                        <td className="pr-6 text-right font-medium text-strong">{fmtK(k.requests)}</td>
                        <td>
                          {k.status === "active" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-weak px-2 py-0.5 font-medium text-success">
                              <span className="size-1.5 rounded-full bg-emerald" />
                              Active
                            </span>
                          ) : k.status === "expiring" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-weak px-2 py-0.5 font-medium text-warning">
                              <span className="size-1.5 rounded-full bg-orange" />
                              Expires in {k.expiresIn}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-weak px-2 py-0.5 font-medium text-muted">
                              <span className="size-1.5 rounded-full bg-soft" />
                              Revoked
                            </span>
                          )}
                        </td>
                        <td className="text-right">
                          {!revoked && (
                            <Popover
                              align="end"
                              width={220}
                              className="p-[7px]"
                              wrapperClassName="relative inline-block"
                              trigger={(props) => (
                                <button type="button" aria-label={`Actions for ${k.name}`} {...props} className="flex size-8 items-center justify-center rounded-full border border-stroke text-strong hover:bg-neutral-weak">
                                  <Icon icon={MoreHorizontalIcon} size={16} />
                                </button>
                              )}
                            >
                              {(close) => (
                                <>
                                  <MenuItem icon={Edit02Icon} onClick={() => (close(), setRenaming(k.id))}>
                                    Rename
                                  </MenuItem>
                                  <MenuItem
                                    icon={GridIcon}
                                    onClick={() => {
                                      close();
                                      navigator.clipboard?.writeText(k.id).catch(() => {});
                                      toast.show(`Key ID ${k.id} copied.`);
                                    }}
                                  >
                                    Copy key ID
                                  </MenuItem>
                                  <MenuItem icon={RepeatIcon} onClick={() => (close(), rotate(k))}>
                                    Rotate key
                                  </MenuItem>
                                  <MenuDivider />
                                  <MenuItem icon={BlockedIcon} danger onClick={() => (close(), setRevoking(k))}>
                                    Revoke key
                                  </MenuItem>
                                </>
                              )}
                            </Popover>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </FadeIn>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <FadeIn index={2} className="min-w-0">
            <Card className="min-w-0 px-6 pb-5 pt-[22px]">
              <CardHeader icon={Shield01Icon} tileClassName="rounded-full bg-brand-weak text-brand" title="Key security" subtitle="Applies to all keys in this workspace" />
              <ul className="mt-6">
                {securityRows.map(([id, title, desc], i) => (
                  <li key={id} className={`flex items-center gap-4 py-3 ${i < securityRows.length - 1 ? "border-b border-stroke-soft" : ""}`}>
                    <span className="flex-1">
                      <span className="block text-sm font-medium text-strong">{title}</span>
                      <span className="block text-xs text-muted">{desc}</span>
                    </span>
                    <Toggle
                      checked={security[id]}
                      onChange={(v) => {
                        setSecurity((s) => ({ ...s, [id]: v }));
                        toast.show(`${title} ${v ? "on" : "off"}.`);
                      }}
                      label={title}
                    />
                  </li>
                ))}
              </ul>
            </Card>
          </FadeIn>
          <FadeIn index={3} className="min-w-0">
            <Card className="flex h-full min-w-0 flex-col px-6 pb-5 pt-[22px]">
              <CardHeader
                icon={ChartColumnIcon}
                tileClassName="rounded-full bg-lime-weak text-lime-strong"
                title="Requests by key"
                subtitle={`Last 7 days · ${fmtK(groups.reduce((s, g) => s + g.req, 0))} requests`}
              />
              <RevealX delay={0.4} className="mt-8 flex h-3 gap-1">
                {groups.map((g) => (
                  <span key={g.label} className="h-full rounded-full" style={{ flexGrow: g.req / total, background: g.color }} />
                ))}
              </RevealX>
              <ul className="mt-5 flex flex-col gap-3">
                {groups.map((g) => (
                  <li key={g.label} className="flex items-start gap-2.5">
                    <span className="mt-1.5 size-2.5 rounded-[3px]" style={{ background: g.color }} />
                    <span className="flex-1">
                      <span className="block text-sm font-medium text-strong">{g.label}</span>
                      <span className="block text-xs text-muted">{g.note}</span>
                    </span>
                    <span className="text-right">
                      <span className="block text-sm font-medium text-strong">{fmtK(g.req)}</span>
                      <span className="block text-xs text-muted">{((g.req / total) * 100).toFixed(1)}%</span>
                    </span>
                  </li>
                ))}
              </ul>
              <Link href="/usage" className="mt-auto border-t border-stroke-soft pt-3 text-xs font-medium text-brand hover:underline">
                Open in Usage →
              </Link>
            </Card>
          </FadeIn>
        </section>
      </div>

      <CreateKeyModal open={modal === "create"} onClose={() => setModal(null)} onCreate={create} />
      <KeyCreatedModal value={created} onClose={() => setCreated(null)} />
      <RevokeModal
        value={revoking}
        onClose={() => setRevoking(null)}
        onRevoke={(k) => {
          setKeys((l) => l.map((x) => (x.id === k.id ? { ...x, status: "revoked", lastUsed: x.lastUsed, expiresIn: undefined } : x)));
          toast.show(`${k.name} was revoked.`);
        }}
      />
      <Toast message={toast.message} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

function CreateKeyModal({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (k: { name: string; env: Env; models: ModelKey[] }) => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Create API key" className="max-w-[480px] rounded-card">
      <CreateBody onClose={onClose} onCreate={onCreate} />
    </Modal>
  );
}

function CreateBody({ onClose, onCreate }: { onClose: () => void; onCreate: (k: { name: string; env: Env; models: ModelKey[] }) => void }) {
  const [name, setName] = useState("Mobile app");
  const [env, setEnv] = useState<Env>("Production");
  const [models, setModels] = useState<ModelKey[]>(["fast"]);
  const [expires, setExpires] = useState("90");
  return (
    <>
      <ModalHeader title="Create API key" subtitle="You will see the full key once" onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <FieldLabel htmlFor="key-name">NAME</FieldLabel>
        <div className={`${inputBox} h-11`}>
          <input id="key-name" data-autofocus value={name} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none" />
        </div>
        <p className="mb-2 mt-4 text-xs font-medium text-soft">ENVIRONMENT</p>
        <div role="radiogroup" className="grid h-10 grid-cols-2 rounded-full bg-neutral-weak p-1">
          {(["Production", "Staging"] as const).map((e) => (
            <button key={e} type="button" role="radio" aria-checked={env === e} onClick={() => setEnv(e)} className={`rounded-full text-xs ${env === e ? "bg-surface font-medium text-strong" : "text-muted hover:text-strong"}`}>
              {e}
            </button>
          ))}
        </div>
        <p className="mb-2 mt-4 text-xs font-medium text-soft">MODELS THIS KEY CAN CALL</p>
        <div className="flex flex-col gap-2.5">
          {ALL.map((m) => {
            const on = models.includes(m);
            return (
              <button key={m} type="button" role="checkbox" aria-checked={on} onClick={() => setModels((l) => (on ? l.filter((x) => x !== m) : [...l, m]))} className="flex items-center gap-2.5 text-left text-sm text-strong">
                <Checkbox checked={on} color="var(--color-brand)" />
                <span className="size-2 rounded-[2px]" style={{ background: modelMeta[m].color }} />
                {modelMeta[m].label}
              </button>
            );
          })}
        </div>
        <FieldLabel>
          <span className="mt-4 block">EXPIRES</span>
        </FieldLabel>
        <Select
          label="Expires"
          value={expires}
          onChange={setExpires}
          options={[
            { value: "30", label: "In 30 days" },
            { value: "90", label: "In 90 days" },
            { value: "365", label: "In 1 year" },
            { value: "never", label: "Never" },
          ]}
          className="h-11"
        />
        <p className="mt-4 rounded-lg bg-neutral-weak px-3 py-2.5 text-xs text-muted">Tip: give each app its own key so you can revoke one safely.</p>
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel="Create key"
        disabled={!name.trim() || models.length === 0}
        onSubmit={() => {
          onCreate({ name: name.trim(), env, models });
          onClose();
        }}
      />
    </>
  );
}

function KeyCreatedModal({ value, onClose }: { value: { key: ApiKey; secret: string } | null; onClose: () => void }) {
  return (
    <Modal open={value !== null} onClose={onClose} label="Copy your new key" className="max-w-[480px] rounded-card">
      {value && <CreatedBody key={value.key.id} value={value} onClose={onClose} />}
    </Modal>
  );
}

function CreatedBody({ value, onClose }: { value: { key: ApiKey; secret: string }; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const [stored, setStored] = useState(false);
  const { key, secret } = value;
  return (
    <>
      <ModalHeader title="Copy your new key" subtitle={`${key.name} · ${key.env} · ${modelsLabel(key.models)}`} onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <div className="flex items-center gap-3 rounded-xl bg-neutral-weak py-2 pl-4 pr-2">
          <code className="min-w-0 flex-1 break-all font-mono text-xs text-strong">{secret}</code>
          <button
            type="button"
            data-autofocus
            onClick={() => {
              navigator.clipboard?.writeText(secret).catch(() => {});
              setCopied(true);
            }}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-contrast px-3.5 text-xs font-medium text-white"
          >
            <Icon icon={copied ? Tick02Icon : Copy01Icon} size={15} />
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <div className="mt-4 flex gap-2.5 rounded-xl bg-warning-weak px-4 py-3">
          <Icon icon={Alert02Icon} size={18} className="mt-px shrink-0 text-orange" />
          <div>
            <p className="text-sm font-medium text-warning">You will not see this key again</p>
            <p className="mt-0.5 text-xs leading-[18px] text-warning">Store it in your secret manager now. If you lose it, create a new key and revoke this one.</p>
          </div>
        </div>
        <button type="button" role="checkbox" aria-checked={stored} onClick={() => setStored((v) => !v)} className="mt-5 flex items-center gap-2.5 text-left text-sm text-strong">
          <Checkbox checked={stored} color="var(--color-brand)" />I have stored this key somewhere safe
        </button>
      </div>
      <div className="border-t border-stroke-soft px-[27px] pb-[23px] pt-[19px]">
        <button type="button" disabled={!stored} onClick={onClose} className="h-11 w-full rounded-full bg-contrast text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40">
          Done
        </button>
      </div>
    </>
  );
}

function RevokeModal({ value, onClose, onRevoke }: { value: ApiKey | null; onClose: () => void; onRevoke: (k: ApiKey) => void }) {
  return (
    <Modal open={value !== null} onClose={onClose} label="Revoke key" className="max-w-[480px] rounded-card">
      {value && <RevokeBody key={value.id} k={value} onClose={onClose} onRevoke={onRevoke} />}
    </Modal>
  );
}

function RevokeBody({ k, onClose, onRevoke }: { k: ApiKey; onClose: () => void; onRevoke: (k: ApiKey) => void }) {
  const [typed, setTyped] = useState("");
  const ok = typed.trim() === k.name;
  return (
    <>
      <ModalHeader title="Revoke key now?" subtitle={k.name} onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <div className="flex gap-2.5 rounded-xl bg-danger-weak px-4 py-3">
          <Icon icon={Alert02Icon} size={18} className="mt-px shrink-0 text-red" />
          <div>
            <p className="text-sm font-medium text-danger">Requests with this key will fail right away</p>
            <p className="mt-0.5 text-xs leading-[18px] text-danger">
              It handled {fmtK(k.requests)} requests in the last 7 days and was last used {k.lastUsed.toLowerCase()}.
              {k.expiresIn ? ` It would expire on its own in ${k.expiresIn}.` : ""}
            </p>
          </div>
        </div>
        <FieldLabel htmlFor="revoke-confirm">
          <span className="mt-5 block">TYPE THE KEY NAME TO CONFIRM</span>
        </FieldLabel>
        <div className={`${inputBox} h-11`}>
          <input id="revoke-confirm" data-autofocus value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={k.name} className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none placeholder:text-soft" />
        </div>
        <p className="mt-3 text-xs text-muted">Check Logs for 401 errors after revoking.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-stroke-soft px-[27px] pb-[23px] pt-[19px]">
        <button type="button" onClick={onClose} className="h-11 rounded-full border border-stroke text-sm font-medium text-strong hover:bg-neutral-weak">
          Cancel
        </button>
        <button
          type="button"
          disabled={!ok}
          onClick={() => {
            onRevoke(k);
            onClose();
          }}
          className="h-11 rounded-full bg-red text-sm font-medium text-on-color transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          Revoke key
        </button>
      </div>
    </>
  );
}
