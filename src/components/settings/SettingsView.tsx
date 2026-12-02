"use client";

import {
  Add01Icon,
  Alert02Icon,
  Cancel01Icon,
  DatabaseIcon,
  Layers01Icon,
  Mail01Icon,
  Settings02Icon,
  SparklesIcon,
  Tick02Icon,
  Upload04Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { FadeIn } from "@/components/ui/motion";
import { Checkbox, MenuDivider, Modal, Popover, Toggle } from "@/components/ui/overlay";
import { Card, CardHeader, Icon } from "@/components/ui/primitives";
import { Toast, useToast } from "@/components/ui/toast";
import { FieldLabel, inputBox, ModalFooter, ModalHeader, Select } from "@/components/usage/UsageModals";
import { user } from "@/data/dashboard";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Role = "Owner" | "Admin" | "Developer" | "Viewer";
type Member = { id: string; name: string; email: string; role: Role; tone: string };
type Invite = { email: string; role: Role; when: string };

const roleInfo: Record<Exclude<Role, "Owner">, string> = {
  Admin: "Manage members, billing and keys",
  Developer: "Playground, logs and Staging keys",
  Viewer: "Read-only access to dashboards",
};

const initialMembers: Member[] = [
  { id: "u1", name: user.name, email: user.email, role: "Owner", tone: "bg-contrast text-white" },
  { id: "u2", name: "Dimas Pratama", email: "dimas@orbit.ai", role: "Admin", tone: "bg-brand-weak text-brand" },
  { id: "u3", name: "Sari Wulandari", email: "sari@orbit.ai", role: "Developer", tone: "bg-lime-weak text-lime-strong" },
  { id: "u4", name: "Bayu Santoso", email: "bayu@orbit.ai", role: "Developer", tone: "bg-neutral-soft text-strong" },
  { id: "u5", name: "Lina Kurnia", email: "lina@orbit.ai", role: "Viewer", tone: "bg-danger-weak text-danger" },
];

type General = {
  name: string;
  slug: string;
  model: string;
  timezone: string;
  retention: string;
  storeBodies: boolean;
  redact: boolean;
  improve: boolean;
};

const initialGeneral: General = {
  name: "Orbit AI",
  slug: "orbit-ai",
  model: "pro",
  timezone: "UTC+08:00",
  retention: "30",
  storeBodies: false,
  redact: true,
  improve: false,
};

type Env = { id: string; name: string; note: string; dot: string; isDefault?: boolean };
const initialEnvs: Env[] = [
  { id: "prod", name: "Production", note: "Live traffic · 3 active keys", dot: "bg-emerald", isDefault: true },
  { id: "staging", name: "Staging", note: "Testing · 1 active key", dot: "bg-orange" },
];

const tabs = ["General", "Members", "Environments", "Notifications", "Security"] as const;
type Tab = (typeof tabs)[number];

const initials = (n: string) => n.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

/* ------------------------------------------------------------------ */
/* Halaman                                                             */
/* ------------------------------------------------------------------ */

export function SettingsView() {
  const [tab, setTab] = useState<Tab>("General");
  const [saved, setSaved] = useState(initialGeneral);
  const [form, setForm] = useState(initialGeneral);
  const [logo, setLogo] = useState<string | null>(null);
  const [members, setMembers] = useState(initialMembers);
  const [invites, setInvites] = useState<Invite[]>([{ email: "nadia@orbit.ai", role: "Developer", when: "2 d ago" }]);
  const [envs, setEnvs] = useState(initialEnvs);
  const [modal, setModal] = useState<null | "invite" | "delete">(null);
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  const set = <K extends keyof General>(k: K, v: General[K]) => setForm((f) => ({ ...f, [k]: v }));
  const show = (t: Tab) => tab === "General" || tab === t;

  const workspaceCard = (
    <Card className="min-w-0 px-6 pb-6 pt-[22px]">
      <CardHeader icon={Settings02Icon} tileClassName="rounded-full bg-brand-weak text-brand" title="Workspace" subtitle="Name, address and defaults" />
      <div className="mt-6 flex items-center gap-4">
        <span className="flex size-14 items-center justify-center overflow-hidden rounded-xl bg-brand text-on-color">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="Workspace logo" className="size-full object-cover" />
          ) : (
            <Icon icon={SparklesIcon} size={26} />
          )}
        </span>
        <span className="flex-1">
          <span className="block text-sm font-medium text-strong">Workspace logo</span>
          <span className="block text-xs text-muted">PNG or SVG, at least 128 px</span>
        </span>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/svg+xml,image/jpeg"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setLogo(URL.createObjectURL(f));
              toast.show("Logo updated.");
            }
          }}
        />
        <button type="button" onClick={() => fileRef.current?.click()} className="flex h-9 items-center gap-1.5 rounded-full border border-stroke px-3.5 text-xs font-medium text-strong hover:bg-neutral-weak">
          <Icon icon={Upload04Icon} size={15} />
          Upload
        </button>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="ws-name">WORKSPACE NAME</FieldLabel>
          <div className={`${inputBox} h-11`}>
            <input id="ws-name" value={form.name} onChange={(e) => set("name", e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none" />
          </div>
        </div>
        <div>
          <FieldLabel htmlFor="ws-url">
            <span className="mt-4 block sm:mt-0">WORKSPACE URL</span>
          </FieldLabel>
          <div className={`${inputBox} h-11`}>
            <span className="text-sm text-soft">app.orbit.ai/</span>
            <input
              id="ws-url"
              value={form.slug}
              onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
              className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none"
            />
          </div>
        </div>
        <div>
          <FieldLabel>
            <span className="mt-4 block">DEFAULT MODEL</span>
          </FieldLabel>
          <Select
            label="Default model"
            value={form.model}
            onChange={(v) => set("model", v)}
            options={[
              { value: "pro", label: "Orbit Pro" },
              { value: "fast", label: "Orbit Fast" },
              { value: "vision", label: "Orbit Vision" },
            ]}
            className="h-11"
            prefix={
              <span
                className="mr-2.5 size-2 rounded-[2px]"
                style={{ background: form.model === "pro" ? "var(--color-brand)" : form.model === "fast" ? "var(--color-lime)" : "var(--color-contrast)" }}
              />
            }
          />
        </div>
        <div>
          <FieldLabel>
            <span className="mt-4 block">TIME ZONE</span>
          </FieldLabel>
          <Select
            label="Time zone"
            value={form.timezone}
            onChange={(v) => set("timezone", v)}
            options={["UTC−08:00", "UTC+00:00", "UTC+07:00", "UTC+08:00", "UTC+09:00"].map((z) => ({ value: z, label: z }))}
            className="h-11"
          />
        </div>
      </div>
    </Card>
  );

  const dataCard = (
    <Card className="min-w-0 px-6 pb-4 pt-[22px]">
      <CardHeader icon={DatabaseIcon} tileClassName="rounded-full bg-neutral-weak text-strong" title="Data and logs" subtitle="What we keep and for how long" />
      <div className="mt-6 flex items-center gap-4 border-b border-stroke-soft pb-4">
        <span className="flex-1">
          <span className="block text-sm font-medium text-strong">Log retention</span>
          <span className="block text-xs text-muted">Older logs are deleted automatically</span>
        </span>
        <Select
          label="Log retention"
          value={form.retention}
          onChange={(v) => set("retention", v)}
          options={[
            { value: "7", label: "7 days" },
            { value: "30", label: "30 days" },
            { value: "90", label: "90 days (Enterprise)" },
          ]}
          className="h-11 w-[150px]"
        />
      </div>
      {(
        [
          ["storeBodies", "Store request and response bodies", "Needed for replay in Playground. May contain user data."],
          ["redact", "Redact emails and phone numbers in logs", "Replaces them with [redacted] before storage"],
          ["improve", "Use workspace data to improve models", "Off by default for every workspace"],
        ] as const
      ).map(([k, t, d]) => (
        <div key={k} className="flex items-center gap-4 py-2.5">
          <span className="flex-1">
            <span className="block text-sm font-medium text-strong">{t}</span>
            <span className="block text-xs text-muted">{d}</span>
          </span>
          <Toggle checked={form[k]} onChange={(v) => set(k, v)} label={t} />
        </div>
      ))}
    </Card>
  );

  const dangerCard = (
    <Card className="min-w-0 border border-danger-border px-6 pb-4 pt-[22px]">
      <h2 className="text-lg font-medium text-danger">Danger zone</h2>
      <div className="mt-3 flex items-center gap-4 border-b border-stroke-soft py-3">
        <span className="flex-1">
          <span className="block text-sm font-medium text-strong">Transfer ownership</span>
          <span className="block text-xs text-muted">Give the Owner role to another member</span>
        </span>
        <Popover
          align="end"
          width={240}
          className="p-[7px]"
          trigger={(props) => (
            <button type="button" {...props} className="h-9 rounded-full border border-stroke px-3.5 text-xs font-medium text-strong hover:bg-neutral-weak">
              Transfer
            </button>
          )}
        >
          {(close) => (
            <>
              <p className="px-2 pb-1 pt-1 text-xs font-medium text-soft">NEW OWNER</p>
              {members
                .filter((m) => m.role === "Admin")
                .map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      close();
                      setMembers((l) => l.map((x) => (x.id === m.id ? { ...x, role: "Owner" } : x.role === "Owner" ? { ...x, role: "Admin" } : x)));
                      toast.show(`${m.name} is now the owner. You are an Admin.`);
                    }}
                    className="flex h-10 w-full items-center gap-2.5 rounded-md px-2 text-left text-sm text-strong hover:bg-neutral-weak"
                  >
                    {m.name}
                  </button>
                ))}
              <p className="px-2 pb-1 pt-2 text-xs text-muted">Only Admins can become the owner.</p>
            </>
          )}
        </Popover>
      </div>
      <div className="flex items-center gap-4 py-3">
        <span className="flex-1">
          <span className="block text-sm font-medium text-strong">Delete workspace</span>
          <span className="block text-xs text-muted">Deletes all agents, keys and logs. You cannot undo this.</span>
        </span>
        <button type="button" onClick={() => setModal("delete")} className="h-9 rounded-full border border-red px-3.5 text-xs font-medium text-danger hover:bg-danger-weak">
          Delete workspace
        </button>
      </div>
    </Card>
  );

  const membersCard = (
    <Card className="min-w-0 px-6 pb-5 pt-[22px]">
      <CardHeader
        icon={UserGroupIcon}
        tileClassName="rounded-full bg-lime-weak text-lime-strong"
        title="Members"
        subtitle={`${members.length} members · ${invites.length} invite${invites.length === 1 ? "" : "s"}`}
        right={
          <button type="button" onClick={() => setModal("invite")} className="mt-1 flex h-8 items-center gap-1.5 rounded-full bg-contrast px-3 text-xs font-medium text-white hover:opacity-90">
            <Icon icon={Add01Icon} size={14} />
            Invite
          </button>
        }
      />
      <ul className="mt-5">
        {members.map((m) => (
          <li key={m.id} className="flex items-center gap-3 border-b border-stroke-soft py-2.5 last:border-0">
            <span className={`flex size-8 items-center justify-center rounded-full text-xs font-medium ${m.tone}`}>{initials(m.name)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-strong">{m.name}</span>
              <span className="block truncate text-xs text-muted">{m.id === "u1" ? "You" : m.email}</span>
            </span>
            {m.role === "Owner" ? (
              <span className="rounded-full bg-neutral-weak px-2.5 py-1 text-xs font-medium text-muted">Owner</span>
            ) : (
              <Popover
                align="end"
                width={280}
                className="p-[7px]"
                trigger={(props) => (
                  <button type="button" {...props} aria-label={`Role for ${m.name}`} className="rounded-full border border-stroke px-2.5 py-1 text-xs font-medium text-strong hover:bg-neutral-weak">
                    {m.role}
                  </button>
                )}
              >
                {(close) => (
                  <>
                    {(Object.keys(roleInfo) as (keyof typeof roleInfo)[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        role="menuitemradio"
                        aria-checked={m.role === r}
                        onClick={() => {
                          close();
                          setMembers((l) => l.map((x) => (x.id === m.id ? { ...x, role: r } : x)));
                          if (m.role !== r) toast.show(`${m.name} is now ${r === "Admin" ? "an" : "a"} ${r}.`);
                        }}
                        className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left ${m.role === r ? "bg-neutral-soft" : "hover:bg-neutral-weak"}`}
                      >
                        <span className="flex-1">
                          <span className="block text-sm font-medium text-strong">{r}</span>
                          <span className="block text-xs text-muted">{roleInfo[r]}</span>
                        </span>
                        {m.role === r && <Icon icon={Tick02Icon} size={18} className="text-brand" />}
                      </button>
                    ))}
                    <MenuDivider />
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        setMembers((l) => l.filter((x) => x.id !== m.id));
                        toast.show(`${m.name} was removed from the workspace.`);
                      }}
                      className="flex h-10 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium text-danger hover:bg-danger-weak"
                    >
                      <Icon icon={Cancel01Icon} size={16} className="text-red" />
                      Remove from workspace
                    </button>
                    <p className="px-3 pb-1 pt-1.5 text-xs text-muted">Changes apply right away</p>
                  </>
                )}
              </Popover>
            )}
          </li>
        ))}
      </ul>
      {invites.map((inv) => (
        <div key={inv.email} className="mt-2 flex items-center gap-3 rounded-xl bg-neutral-weak px-3.5 py-2.5">
          <Icon icon={Mail01Icon} size={16} className="text-muted" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-medium text-strong">{inv.email}</span>
            <span className="block text-xs text-muted">
              Invited {inv.when} · {inv.role}
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              setInvites((l) => l.map((x) => (x.email === inv.email ? { ...x, when: "just now" } : x)));
              toast.show(`Invite resent to ${inv.email}.`);
            }}
            className="text-xs font-medium text-brand hover:underline"
          >
            Resend
          </button>
        </div>
      ))}
    </Card>
  );

  const envCard = (
    <Card className="min-w-0 px-6 pb-6 pt-[22px]">
      <CardHeader icon={Layers01Icon} tileClassName="rounded-full bg-neutral-weak text-strong" title="Environments" subtitle="Separate keys, logs and limits" />
      <div className="mt-5 flex flex-col gap-3">
        {envs.map((e) => (
          <EnvRow
            key={e.id}
            env={e}
            onRename={(name) => {
              setEnvs((l) => l.map((x) => (x.id === e.id ? { ...x, name } : x)));
              toast.show(`Environment renamed to ${name}.`);
            }}
          />
        ))}
        <button
          type="button"
          onClick={() => {
            const n = envs.length;
            setEnvs((l) => [...l, { id: `env${Date.now()}`, name: n === 2 ? "Development" : `Environment ${n + 1}`, note: "No keys yet", dot: "bg-brand" }]);
          }}
          className="flex h-14 items-center justify-center gap-2 rounded-xl border border-dashed border-stroke text-sm font-medium text-strong hover:bg-neutral-weak"
        >
          <Icon icon={Add01Icon} size={16} />
          Add environment
        </button>
      </div>
    </Card>
  );

  return (
    <>
      <FadeIn index={0}>
        <header className="relative z-20">
          <h1 className="text-[28px] font-medium leading-9 tracking-[-0.32px] sm:text-[32px] sm:leading-10">Settings</h1>
          <p className="mt-0.5 text-sm leading-[22px] text-muted">Workspace settings for {saved.name}</p>
        </header>
      </FadeIn>
      <FadeIn index={1} className="mt-4">
        <div role="tablist" className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`h-9 rounded-full px-3.5 text-xs font-medium transition-colors ${tab === t ? "bg-contrast text-white" : "border border-stroke bg-surface text-strong hover:bg-neutral-weak"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </FadeIn>

      <div className="mt-3 pb-20">
        {tab === "General" ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-4">
              <FadeIn index={2}>{workspaceCard}</FadeIn>
              <FadeIn index={3}>{dataCard}</FadeIn>
              <FadeIn index={4}>{dangerCard}</FadeIn>
            </div>
            <div className="relative z-10 flex min-w-0 flex-col gap-4">
              <FadeIn index={5}>{membersCard}</FadeIn>
              <FadeIn index={6}>{envCard}</FadeIn>
            </div>
          </div>
        ) : (
          <div className="max-w-[740px]">
            {show("Members") && tab === "Members" && membersCard}
            {tab === "Environments" && envCard}
            {tab === "Notifications" && <NotificationsCard onChange={(m) => toast.show(m)} />}
            {tab === "Security" && <SecurityCard onChange={(m) => toast.show(m)} />}
          </div>
        )}
      </div>

      {/* Bar perubahan yang belum disimpan */}
      <AnimatePresence>
        {dirty && (
          <motion.div
            role="region"
            aria-label="Unsaved changes"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="on-dark fixed bottom-6 left-1/2 z-40 flex w-[min(600px,calc(100vw-32px))] -translate-x-1/2 items-center gap-3 rounded-full bg-contrast py-2 pl-5 pr-2 text-white shadow-e4 lg:left-[calc(50%+128px)]"
          >
            <Icon icon={Alert02Icon} size={18} className="text-lime" />
            <span className="flex-1 text-sm">You have unsaved changes</span>
            <button type="button" onClick={() => setForm(saved)} className="h-10 rounded-full border border-[#3b4551] px-5 text-sm font-medium hover:bg-[#23282e]">
              Discard
            </button>
            <button
              type="button"
              onClick={() => {
                setSaved(form);
                toast.show("Settings saved.");
              }}
              className="h-10 rounded-full bg-lime px-5 text-sm font-medium text-strong hover:opacity-90"
            >
              Save changes
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <InviteModal
        open={modal === "invite"}
        onClose={() => setModal(null)}
        existing={[...members.map((m) => m.email), ...invites.map((i) => i.email)]}
        onSend={(emails, role) => {
          setInvites((l) => [...l, ...emails.map((email) => ({ email, role, when: "just now" }))]);
          toast.show(`${emails.length} invite${emails.length === 1 ? "" : "s"} sent.`);
        }}
      />
      <DeleteModal
        open={modal === "delete"}
        onClose={() => setModal(null)}
        name={saved.name}
        slug={saved.slug}
        onDelete={() => toast.show("Workspace deletion is turned off in this demo. Nothing was deleted.")}
      />
      <Toast message={toast.message} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Bagian kecil                                                        */
/* ------------------------------------------------------------------ */

function EnvRow({ env, onRename }: { env: Env; onRename: (n: string) => void }) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="rounded-xl bg-neutral-weak px-4 py-3">
      <div className="flex items-center gap-2.5">
        <span className={`size-2 rounded-full ${env.dot}`} />
        {editing ? (
          <input
            autoFocus
            aria-label="Environment name"
            defaultValue={env.name}
            onBlur={(e) => {
              const v = e.target.value.trim();
              if (v && v !== env.name) onRename(v);
              setEditing(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              if (e.key === "Escape") setEditing(false);
            }}
            className="min-w-0 flex-1 rounded-md border border-brand bg-surface px-1.5 text-sm font-medium text-strong outline-none"
          />
        ) : (
          <span className="flex-1 text-sm font-medium text-strong">{env.name}</span>
        )}
        {env.isDefault && <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-strong">Default</span>}
      </div>
      <div className="mt-0.5 flex items-center justify-between pl-[18px] text-xs">
        <span className="text-muted">{env.note}</span>
        <button type="button" onClick={() => setEditing(true)} className="font-medium text-brand hover:underline">
          Edit
        </button>
      </div>
    </div>
  );
}

function ToggleList({ title, rows, onChange }: { title: string; rows: [string, string, boolean][]; onChange: (m: string) => void }) {
  const [state, setState] = useState(rows.map((r) => r[2]));
  return (
    <Card className="px-6 pb-4 pt-[22px]">
      <h2 className="text-lg font-medium text-strong">{title}</h2>
      <div className="mt-3">
        {rows.map(([t, d], i) => (
          <div key={t} className="flex items-center gap-4 border-b border-stroke-soft py-3 last:border-0">
            <span className="flex-1">
              <span className="block text-sm font-medium text-strong">{t}</span>
              <span className="block text-xs text-muted">{d}</span>
            </span>
            <Toggle
              checked={state[i]}
              onChange={(v) => {
                setState((s) => s.map((x, j) => (j === i ? v : x)));
                onChange(`${t} ${v ? "on" : "off"}.`);
              }}
              label={t}
            />
          </div>
        ))}
      </div>
    </Card>
  );
}

function NotificationsCard({ onChange }: { onChange: (m: string) => void }) {
  return (
    <ToggleList
      title="Notifications"
      onChange={onChange}
      rows={[
        ["Agent errors", "Email when an agent fails 3 runs in a row", true],
        ["Usage alerts", "Email and in-app when an alert triggers", true],
        ["Weekly summary", "Spend and usage every Monday", false],
        ["Product updates", "New models and features", false],
      ]}
    />
  );
}

function SecurityCard({ onChange }: { onChange: (m: string) => void }) {
  return (
    <ToggleList
      title="Security"
      onChange={onChange}
      rows={[
        ["Require two-factor sign-in", "Every member must use 2FA", true],
        ["Sign out after 12 h of inactivity", "Applies to the web dashboard", true],
        ["Single sign-on (SAML)", "Available on the Enterprise plan", false],
      ]}
    />
  );
}

function InviteModal({ open, onClose, onSend, existing }: { open: boolean; onClose: () => void; onSend: (emails: string[], role: Role) => void; existing: string[] }) {
  return (
    <Modal open={open} onClose={onClose} label="Invite members" className="max-w-[480px] rounded-card">
      <InviteBody onClose={onClose} onSend={onSend} existing={existing} />
    </Modal>
  );
}

const EMAIL = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;

function InviteBody({ onClose, onSend, existing }: { onClose: () => void; onSend: (emails: string[], role: Role) => void; existing: string[] }) {
  const [emails, setEmails] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState<Exclude<Role, "Owner">>("Developer");
  const [envs, setEnvs] = useState({ production: false, staging: true });
  const commit = (text: string) => {
    const parts = text.split(/[,\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (parts.length) setEmails((l) => [...new Set([...l, ...parts])]);
    setDraft("");
  };
  const valid = emails.filter((e) => EMAIL.test(e) && !existing.includes(e));
  const invalid = emails.filter((e) => !EMAIL.test(e));
  const dupes = emails.filter((e) => existing.includes(e));
  const allEmails = draft.trim() ? [...emails, draft.trim().toLowerCase()] : emails;
  const sendCount = allEmails.filter((e) => EMAIL.test(e) && !existing.includes(e)).length;

  return (
    <>
      <ModalHeader title="Invite members" subtitle="They get an email with a join link" onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <FieldLabel htmlFor="invite-emails">EMAIL ADDRESSES</FieldLabel>
        <div className="flex min-h-[84px] flex-wrap content-start gap-1.5 rounded-xl border border-stroke p-2.5 focus-within:border-2 focus-within:border-brand focus-within:p-[9px]">
          {emails.map((e) => (
            <span
              key={e}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                !EMAIL.test(e) || existing.includes(e) ? "bg-danger-weak text-danger" : "bg-neutral-weak text-strong"
              }`}
            >
              {e}
              <button type="button" aria-label={`Remove ${e}`} onClick={() => setEmails((l) => l.filter((x) => x !== e))}>
                <Icon icon={Cancel01Icon} size={12} />
              </button>
            </span>
          ))}
          <input
            id="invite-emails"
            data-autofocus
            value={draft}
            onChange={(e) => (e.target.value.endsWith(",") ? commit(e.target.value) : setDraft(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === "Tab") {
                if (draft.trim()) {
                  e.preventDefault();
                  commit(draft);
                }
              } else if (e.key === "Backspace" && !draft && emails.length) setEmails((l) => l.slice(0, -1));
            }}
            onBlur={() => draft.trim() && commit(draft)}
            onPaste={(e) => {
              e.preventDefault();
              commit(e.clipboardData.getData("text"));
            }}
            placeholder={emails.length ? "Add more, separated by commas" : "name@company.com, …"}
            className="min-w-[160px] flex-1 bg-transparent px-1 text-xs text-strong outline-none placeholder:text-soft"
          />
        </div>
        {(invalid.length > 0 || dupes.length > 0) && (
          <p className="mt-1.5 text-xs text-danger">
            {invalid.length > 0 && `${invalid.length} invalid address${invalid.length === 1 ? "" : "es"}. `}
            {dupes.length > 0 && `${dupes.length} already in the workspace.`}
          </p>
        )}
        <FieldLabel>
          <span className="mt-4 block">ROLE</span>
        </FieldLabel>
        <Select label="Role" value={role} onChange={(v) => setRole(v as typeof role)} options={Object.keys(roleInfo).map((r) => ({ value: r, label: r }))} className="h-11" />
        <p className="mt-2 text-xs text-muted">{roleInfo[role]}.</p>
        <p className="mb-2.5 mt-4 text-xs font-medium text-soft">ENVIRONMENT ACCESS</p>
        {(["production", "staging"] as const).map((k) => (
          <button key={k} type="button" role="checkbox" aria-checked={envs[k]} onClick={() => setEnvs((e) => ({ ...e, [k]: !e[k] }))} className="mb-2.5 flex items-center gap-2.5 text-sm capitalize text-strong">
            <Checkbox checked={envs[k]} color="var(--color-brand)" />
            {k}
          </button>
        ))}
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel={sendCount ? `Send ${sendCount} invite${sendCount === 1 ? "" : "s"}` : "Send invites"}
        disabled={sendCount === 0 || (!envs.production && !envs.staging)}
        onSubmit={() => {
          const final = [...new Set([...valid, ...(draft.trim() && EMAIL.test(draft.trim().toLowerCase()) && !existing.includes(draft.trim().toLowerCase()) ? [draft.trim().toLowerCase()] : [])])];
          onSend(final, role);
          onClose();
        }}
      />
    </>
  );
}

function DeleteModal({ open, onClose, name, slug, onDelete }: { open: boolean; onClose: () => void; name: string; slug: string; onDelete: () => void }) {
  return (
    <Modal open={open} onClose={onClose} label={`Delete ${name}`} className="max-w-[480px] rounded-card">
      <DeleteBody onClose={onClose} name={name} slug={slug} onDelete={onDelete} />
    </Modal>
  );
}

function DeleteBody({ onClose, name, slug, onDelete }: { onClose: () => void; name: string; slug: string; onDelete: () => void }) {
  const [typed, setTyped] = useState("");
  const ok = typed.trim() === slug;
  return (
    <>
      <ModalHeader title={`Delete ${name}?`} subtitle="This removes the workspace for every member" onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <div className="flex gap-2.5 rounded-xl bg-danger-weak px-4 py-3">
          <Icon icon={Alert02Icon} size={18} className="mt-px shrink-0 text-red" />
          <div>
            <p className="text-sm font-medium text-danger">You will lose</p>
            <ul className="mt-1 list-disc pl-4 text-xs leading-5 text-danger">
              <li>3 agents and their run history</li>
              <li>4 active API keys, which stop working at once</li>
              <li>68K+ logs and all invoices in the dashboard</li>
            </ul>
          </div>
        </div>
        <FieldLabel htmlFor="delete-confirm">
          <span className="mt-5 block">TYPE {slug.toUpperCase()} TO CONFIRM</span>
        </FieldLabel>
        <div className={`${inputBox} h-11`}>
          <input id="delete-confirm" data-autofocus value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={slug} className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none placeholder:text-soft" />
        </div>
        <p className="mt-3 text-xs text-muted">Download invoices first if you need them for accounting.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-stroke-soft px-[27px] pb-[23px] pt-[19px]">
        <button type="button" onClick={onClose} className="h-11 rounded-full border border-stroke text-sm font-medium text-strong hover:bg-neutral-weak">
          Cancel
        </button>
        <button
          type="button"
          disabled={!ok}
          onClick={() => {
            onDelete();
            onClose();
          }}
          className="h-11 rounded-full bg-red text-sm font-medium text-on-color transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          Delete workspace
        </button>
      </div>
    </>
  );
}
