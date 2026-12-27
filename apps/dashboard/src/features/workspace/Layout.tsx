import {
  createContext,
  lazy,
  memo,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { docsHome, welcomeLinks } from "@/features/welcome/config";
import {
  Check,
  ChevronDown,
  ExternalLink,
  FileText,
  Globe,
  Home,
  KeyRound,
  LifeBuoy,
  Mail,
  Mailbox,
  Menu,
  MessagesSquare,
  PanelLeft,
  PanelLeftClose,
  PenSquare,
  Plus,
  Search,
  Settings,
  Sparkles,
  UserPlus,
  UserRoundCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import { usePhrase } from "@/features/i18n/i18n";
import { LanguageSwitcher } from "@/features/i18n/LanguageSwitcher";
import { NotificationBell, ThemeToggle, UserMenu } from "@/components/shared/Toolbar";
import { BrandIcon } from "@/components/shared/BrandIcon";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { admin, AdminError } from "@/lib/admin-api";
import { useAuth } from "@/features/auth/auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import {
  rememberWorkspace,
  useProjects,
  useWorkspace,
  useWsKey,
  WorkspaceProvider,
} from "./context";
import { detailLabels, findNav, navGroups } from "./nav";
import { Empty, ErrorState, errorMessage, Field, inputClass, run } from "./ui";
import { type ComposePrefill } from "./pages/Compose";

const ComposePanel = lazy(() =>
  import("./pages/Compose").then((m) => ({ default: m.ComposePanel })),
);
const AgentWidget = lazy(() => import("./AgentWidget").then((m) => ({ default: m.AgentWidget })));

// ---------------------------------------------------------------- compose context

type ComposeCtx = { open: (prefill?: ComposePrefill) => void };
const ComposeContext = createContext<ComposeCtx>({ open: () => {} });
export const useCompose = () => useContext(ComposeContext);

// ---------------------------------------------------------------- new project

export function NewProjectDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const phrase = usePhrase();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const valid = /^[A-Za-z0-9_-]{1,64}$/.test(name);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return setError(phrase("Use 1–64 letters, digits, dashes or underscores."));
    setBusy(true);
    setError("");
    try {
      await admin.send("/projects", "POST", { name });
      await client.invalidateQueries({ queryKey: ["projects"] });
      onOpenChange(false);
      setName("");
      rememberWorkspace(name);
      navigate(`/p/${encodeURIComponent(name)}/setup`, { state: { created: true } });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>{phrase("New project")}</DialogTitle>
        <DialogDescription>
          {phrase(
            "A project opens in Live. Choose Sandbox only when sending a test. You will land on its setup checklist.",
          )}
        </DialogDescription>
        <form onSubmit={submit} className="space-y-4">
          <Field
            label={phrase("Project name")}
            error={error}
            hint={phrase("Letters, digits, dashes or underscores. Used in links.")}
          >
            <input
              autoFocus
              className={inputClass}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(
                  e.target.value && !/^[A-Za-z0-9_-]{1,64}$/.test(e.target.value)
                    ? phrase("Use 1–64 letters, digits, dashes or underscores.")
                    : "",
                );
              }}
              placeholder="sacas"
            />
          </Field>
          <Button type="submit" disabled={busy || !valid}>
            {busy ? phrase("Creating…") : phrase("Create project")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------- switcher

function useSegment() {
  const { pathname } = useLocation();
  const parts = pathname.split("/").filter(Boolean); // p, project, segment, ...
  return { segment: parts[2] ?? "dashboard", rest: parts.slice(2) };
}

function WorkspaceSwitcher({ compact }: { compact?: boolean }) {
  const phrase = usePhrase();
  const { project } = useWorkspace();
  const { segment } = useSegment();
  const navigate = useNavigate();
  const projects = useProjects();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const go = (p: string) => {
    setOpen(false);
    setQ("");
    rememberWorkspace(p);
    navigate(`/p/${encodeURIComponent(p)}/${segment}`);
  };
  const list = (projects.data ?? []).filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const initial = (project.trim()[0] ?? "N").toUpperCase();
  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-left text-sm transition hover:bg-foreground/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              compact && "justify-center px-0",
            )}
            aria-label={phrase("Switch project")}
          >
            <span
              className="grid size-7 shrink-0 place-items-center rounded-lg bg-foreground text-xs font-semibold text-background shadow-xs"
              aria-hidden
            >
              {initial}
            </span>
            {!compact && (
              <>
                <span className="min-w-0 flex-1 truncate font-semibold text-foreground">
                  {project}
                </span>
                <ChevronDown size={15} className="shrink-0 text-muted-foreground" />
              </>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72 p-2">
          <input
            className={inputClass}
            placeholder={phrase("Search projects…")}
            aria-label={phrase("Search projects")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <ul
            className="mt-2 max-h-64 overflow-auto"
            role="listbox"
            aria-label={phrase("Projects")}
          >
            {projects.isPending && (
              <li className="p-2 text-sm text-muted-foreground">{phrase("Loading…")}</li>
            )}
            {list.map((p) => (
              <li key={p.id}>
                <button
                  role="option"
                  aria-selected={p.name === project}
                  onClick={() => go(p.name)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                >
                  <span className="truncate">{p.name}</span>
                  {p.name === project && <Check size={14} />}
                </button>
              </li>
            ))}
            {!projects.isPending && !list.length && (
              <li className="p-2 text-sm text-muted-foreground">{phrase("No project matches.")}</li>
            )}
          </ul>
          <button
            onClick={() => {
              setOpen(false);
              setCreating(true);
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-md border-t px-2 py-2 text-left text-sm font-medium text-primary hover:bg-muted"
          >
            <Plus size={14} /> {phrase("New project")}
          </button>
        </PopoverContent>
      </Popover>
      <NewProjectDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}

// ---------------------------------------------------------------- rail + sidebar

type RailSection = "home" | "ai" | "channels" | "settings";

const railGroups: Record<RailSection, string[] | null> = {
  home: null, // show full workspace navigation on Home
  ai: ["Agents", "Workspace"],
  channels: ["Mail", "Audience", "Forms", "Chat"],
  settings: ["Workspace", "Developers", "Admin"],
};

const railItems: {
  id: RailSection;
  label: string;
  icon: LucideIcon;
  defaultPath: string;
}[] = [
  { id: "home", label: "Home", icon: Home, defaultPath: "dashboard" },
  { id: "ai", label: "Agent", icon: Sparkles, defaultPath: "agent" },
  { id: "channels", label: "Inbox", icon: MessagesSquare, defaultPath: "inbox" },
  { id: "settings", label: "Settings", icon: Settings, defaultPath: "settings" },
];

function SidebarPromoCard({
  onDismiss,
  onExplore,
}: {
  onDismiss: () => void;
  onExplore: () => void;
}) {
  const phrase = usePhrase();
  const { project } = useWorkspace();
  const initial = (project.trim()[0] ?? "N").toUpperCase();
  return (
    <div className="relative rounded-2xl border border-border/80 bg-background p-3 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-md bg-blue-500/12 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
          {phrase("New")}
        </span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={phrase("Dismiss")}
          className="rounded-md p-0.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <X size={14} />
        </button>
      </div>
      <button
        type="button"
        onClick={onExplore}
        className="mt-2 block w-full text-left focus-visible:outline-none"
      >
        <p className="text-[13px] font-medium leading-snug text-foreground">
          {phrase("Navigation made easy.")}
        </p>
        <p className="text-[13px] leading-snug text-muted-foreground">
          {phrase("Explore what's new")}
        </p>
        <div
          aria-hidden
          className="mt-2.5 overflow-hidden rounded-xl border border-border/60 bg-gradient-to-br from-blue-100/80 via-indigo-50/70 to-sky-100/80 p-2.5 dark:from-blue-950/50 dark:via-indigo-950/40 dark:to-slate-900/60"
        >
          <div className="rounded-lg border border-border/60 bg-background p-2 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-foreground">
              <span className="grid size-4 place-items-center rounded bg-foreground text-[9px] text-background">
                {initial}
              </span>
              <span className="truncate">{project}</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <Home size={11} />
              <span className="inline-flex items-center gap-1 rounded-full bg-foreground/[0.07] px-2 py-0.5 font-medium text-foreground">
                <Sparkles size={10} />
                {phrase("Agent")}
              </span>
              <Search size={11} />
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-foreground/80">
              <PenSquare size={10} />
              <span>{phrase("Compose")}</span>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

const Sidebar = memo(function Sidebar({
  rail = "home",
  onCollapse,
  onNavigate,
}: {
  rail?: RailSection;
  onCollapse?: () => void;
  onNavigate?: () => void;
}) {
  const currentPage = useLocation().pathname.split("/")[3] ?? "";
  const { user } = useAuth();
  const phrase = usePhrase();
  const { to, api, info } = useWorkspace();
  const navigate = useNavigate();
  const key = useWsKey();
  const compose = useCompose();
  const [promoDismissed, setPromoDismissed] = useState(() => {
    try {
      return localStorage.getItem("njiwa_nav_promo_v1") === "1";
    } catch {
      return false;
    }
  });
  const unread = useQuery({
    queryKey: key("unread"),
    queryFn: ({ signal }) => api.get<{ total: number }>("/inbox/unread", { signal }),
    refetchInterval: 30_000,
  });
  const checklist = useQuery({
    queryKey: key("checklist"),
    queryFn: () => api.get<{ complete: boolean }>("/checklist"),
  });
  const allowedGroups = railGroups[rail];
  const dismissPromo = () => {
    setPromoDismissed(true);
    try {
      localStorage.setItem("njiwa_nav_promo_v1", "1");
    } catch {
      // ignore storage errors
    }
  };
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1 px-2 pt-3 pb-2">
        <WorkspaceSwitcher />
        {onCollapse && (
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
            aria-label={phrase("Toggle sidebar")}
            onClick={onCollapse}
          >
            <PanelLeftClose size={17} />
          </Button>
        )}
      </div>

      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            compose.open();
          }}
          aria-label={phrase("Compose")}
          className="flex w-full items-center gap-2.5 rounded-xl border border-border/90 bg-background px-3 py-2 text-sm font-medium text-foreground shadow-xs transition hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PenSquare size={16} className="shrink-0" />
          <span>{phrase("Compose")}</span>
        </button>
      </div>

      <nav
        aria-label={phrase("Main navigation")}
        className="flex-1 space-y-4 overflow-y-auto px-3 pb-4"
      >
        {navGroups
          .filter((g) => !allowedGroups || allowedGroups.includes(g.label))
          .map((g) => {
            const items = g.items
              .filter((i) => !(i.path === "setup" && checklist.data?.complete))
              .filter((i) => !i.operator || user?.installation_operator !== false)
              .filter((i) => i.feature !== "forms" || info?.forms_enabled)
              .filter((i) => i.feature !== "chat" || info?.chat_enabled)
              .filter((i) => i.external !== "docs" || !!welcomeLinks.docs);
            if (items.length === 0) return null;
            return (
              <div key={g.label}>
                <p className="mb-1 px-2.5 text-[11px] font-medium text-muted-foreground/85">
                  {phrase(g.label)}
                </p>
                <ul className="space-y-0.5">
                  {items.map(({ path, label, icon: Icon, badge, external, also }) => (
                    <li key={path}>
                      {external === "docs" ? (
                        <a
                          href={docsHome()}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={onNavigate}
                          className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm font-medium text-foreground/75 transition hover:bg-foreground/[0.05] hover:text-foreground"
                        >
                          <Icon size={17} className="shrink-0" />
                          <span className="flex-1 truncate">{phrase(label)}</span>
                          <ExternalLink size={13} className="text-muted-foreground" aria-hidden />
                        </a>
                      ) : (
                        <NavLink
                          to={to(path)}
                          onClick={onNavigate}
                          className={({ isActive }) =>
                            cn(
                              "flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm font-medium transition",
                              isActive || also?.includes(currentPage)
                                ? "bg-foreground/[0.07] text-foreground"
                                : "text-foreground/75 hover:bg-foreground/[0.04] hover:text-foreground",
                            )
                          }
                        >
                          <Icon size={17} className="shrink-0" />
                          <span className="flex-1 truncate">{phrase(label)}</span>
                          {badge === "unread" && !!unread.data?.total && (
                            <span
                              className="rounded-full bg-blue-500/15 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-blue-700 dark:text-blue-300"
                              aria-label={`${unread.data.total} unread`}
                            >
                              {unread.data.total}
                            </span>
                          )}
                        </NavLink>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
      </nav>

      <div className="mt-auto space-y-2 border-t border-border/60 p-3">
        {!promoDismissed && (
          <SidebarPromoCard
            onDismiss={dismissPromo}
            onExplore={() => {
              onNavigate?.();
              navigate(to("agent"));
            }}
          />
        )}
        <div className="space-y-0.5 pt-1">
          <NavLink
            to={to("members")}
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-sm font-medium text-foreground/80 transition hover:bg-foreground/[0.05] hover:text-foreground"
          >
            <UserPlus size={16} className="shrink-0" />
            <span>{phrase("Add members")}</span>
          </NavLink>
          {welcomeLinks.docs ? (
            <a
              href={docsHome()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onNavigate}
              className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-sm font-medium text-foreground/80 transition hover:bg-foreground/[0.05] hover:text-foreground"
            >
              <LifeBuoy size={16} className="shrink-0" />
              <span>{phrase("Help")}</span>
              <span className="rounded-md bg-blue-500/12 px-1.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                {phrase("Docs")}
              </span>
            </a>
          ) : (
            <NavLink
              to={to("dns-guide")}
              onClick={onNavigate}
              className="flex items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-sm font-medium text-foreground/80 transition hover:bg-foreground/[0.05] hover:text-foreground"
            >
              <LifeBuoy size={16} className="shrink-0" />
              <span>{phrase("Help")}</span>
            </NavLink>
          )}
        </div>
        <div className="flex items-center justify-between pt-1">
          <UserMenu />
          <NotificationBell />
        </div>
      </div>
    </div>
  );
});

// ---------------------------------------------------------------- global search

type Hit = { kind: string; id: string; label: string; detail: string };

const hitMeta: Record<string, { label: string; icon: LucideIcon }> = {
  message: { label: "Messages", icon: Mail },
  domain: { label: "Domains", icon: Globe },
  sender: { label: "Senders", icon: UserRoundCheck },
  template: { label: "Templates", icon: FileText },
  api_key: { label: "API keys", icon: KeyRound },
  mailbox: { label: "Mailboxes", icon: Mailbox },
};

const searchScopes = [
  "Pages",
  "Messages",
  "Domains",
  "Senders",
  "Templates",
  "API keys",
  "Mailboxes",
];

function GlobalSearch() {
  const phrase = usePhrase();
  const { api, to } = useWorkspace();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 250);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (
        e.key === "/" &&
        !(e.target as HTMLElement).closest("input,textarea,select,[contenteditable]")
      ) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const hits = useQuery({
    queryKey: ["search", api.base, debounced],
    queryFn: () => api.get<{ items: Hit[] }>(`/search?q=${encodeURIComponent(debounced)}`),
    enabled: open && debounced.length >= 2,
  });
  const pages = navGroups
    .flatMap((g) => g.items)
    .filter((i) => q && phrase(i.label).toLowerCase().includes(q.toLowerCase()));
  const target = (h: Hit) =>
    ({
      message: to(`messages/${h.id}`),
      domain: to(`domains/${h.id}`),
      sender: to("senders"),
      template: to(`templates?id=${h.id}`),
      api_key: to(`messages?api_key=${encodeURIComponent(h.id)}`),
      mailbox: to(`inbox?mailbox=${h.id}`),
    })[h.kind] ?? to("dashboard");
  const goTo = (path: string) => {
    setOpen(false);
    setQ("");
    navigate(path);
  };
  const rows = [
    ...pages.map((p) => ({
      key: "page-" + p.path,
      group: phrase("Pages"),
      icon: p.icon,
      label: phrase(p.label),
      detail: "",
      path: to(p.path),
    })),
    ...(hits.data?.items ?? []).map((h) => {
      const meta = hitMeta[h.kind];
      return {
        key: h.kind + h.id,
        group: phrase(meta?.label ?? h.kind),
        icon: meta?.icon ?? Search,
        label: h.label,
        detail: h.detail,
        path: target(h),
      };
    }),
  ];
  useEffect(() => setActive(0), [debounced, pages.length, hits.data]);
  const current = rows.length ? Math.min(active, rows.length - 1) : 0;
  const onSearchKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (!rows.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(rows.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && rows[current]) {
      e.preventDefault();
      goTo(rows[current].path);
    }
  };
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label={phrase("Search")}
        className="touch-target gap-2"
      >
        <Search size={17} />
        <span className="hidden text-muted-foreground lg:inline">{phrase("Search")}</span>
        <kbd className="hidden rounded border px-1 text-[10px] text-muted-foreground lg:inline">
          Ctrl K
        </kbd>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl gap-0 overflow-hidden p-0">
          <DialogTitle className="sr-only">{phrase("Search")}</DialogTitle>
          <DialogDescription className="sr-only">
            {phrase(
              "Message ID or full recipient address, domains, senders, templates, API keys, mailboxes and pages.",
            )}
          </DialogDescription>
          <div className="flex items-center gap-3 border-b px-4 pr-12">
            <Search size={18} className="shrink-0 text-muted-foreground" aria-hidden />
            <input
              autoFocus
              className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onSearchKey}
              placeholder={phrase("Search pages, messages, and records")}
              aria-label={phrase("Search")}
              aria-activedescendant={rows[current] ? "search-" + rows[current].key : undefined}
            />
          </div>
          <ul className="flex flex-wrap gap-1.5 px-4 py-3" aria-label={phrase("Search covers")}>
            {searchScopes.map((scope) => (
              <li
                key={scope}
                className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
              >
                {phrase(scope)}
              </li>
            ))}
          </ul>
          <ul className="max-h-80 overflow-auto px-2 pb-2" aria-live="polite" role="listbox">
            {rows.map((row, i) => {
              const Icon = row.icon;
              const showGroup = i === 0 || rows[i - 1].group !== row.group;
              return (
                <li key={row.key} role="presentation">
                  {showGroup && (
                    <p className="px-2 pb-1 pt-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      {row.group}
                    </p>
                  )}
                  <button
                    id={"search-" + row.key}
                    role="option"
                    aria-selected={i === current}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm focus-visible:outline-none",
                      i === current ? "bg-primary/10" : "hover:bg-muted",
                    )}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => goTo(row.path)}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                      <Icon size={16} aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{row.label}</span>
                      {row.detail && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {row.detail}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
            {q.trim().length > 0 && q.trim().length < 2 && pages.length === 0 && (
              <li className="px-3 py-6 text-center text-sm text-muted-foreground">
                {phrase(
                  "Type at least two characters to search records. A page name can be shorter.",
                )}
              </li>
            )}
            {debounced.length >= 2 && hits.isFetching && (
              <li className="px-3 py-2 text-sm text-muted-foreground">{phrase("Searching…")}</li>
            )}
            {debounced.length >= 2 && hits.data && !hits.data.items.length && !pages.length && (
              <li className="px-3 py-6 text-center text-sm text-muted-foreground">
                {phrase("Nothing found in this project and environment.")}
              </li>
            )}
            {!q.trim() && (
              <li className="px-3 py-6 text-center text-sm text-muted-foreground">
                {phrase(
                  "Search a page by name, or a message, domain, sender, template, key, or mailbox.",
                )}
              </li>
            )}
          </ul>
          <div className="flex items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground">
            <span>{phrase("Arrow keys move. Enter opens.")}</span>
            <span>Esc</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ---------------------------------------------------------------- breadcrumbs

function Breadcrumbs() {
  const phrase = usePhrase();
  const { project, to } = useWorkspace();
  const { segment, rest } = useSegment();
  const found = findNav(segment);
  const detail = rest[1];
  return (
    <nav aria-label={phrase("Breadcrumb")} className="hidden min-w-0 sm:block">
      <ol className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
        <li>
          <Link to={to("dashboard")} className="hover:text-foreground">
            {project}
          </Link>
        </li>
        {found && (
          <>
            <li aria-hidden>/</li>
            <li>{phrase(found.group.label)}</li>
            <li aria-hidden>/</li>
            <li>
              {detail ? (
                <Link to={to(segment)} className="hover:text-foreground">
                  {phrase(found.item.label)}
                </Link>
              ) : (
                <span aria-current="page" className="text-foreground">
                  {phrase(found.item.label)}
                </span>
              )}
            </li>
          </>
        )}
        {!found && detailLabels[segment] && (
          <>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-foreground">
              {phrase(detailLabels[segment])}
            </li>
          </>
        )}
        {detail && (
          <>
            <li aria-hidden>/</li>
            <li aria-current="page" className="max-w-40 truncate text-foreground">
              {detailLabels[detail]
                ? phrase(detailLabels[detail])
                : decodeURIComponent(detail).slice(0, 12)}
            </li>
          </>
        )}
      </ol>
    </nav>
  );
}

// ---------------------------------------------------------------- shell

/** The installation's organization, as named in the first-run setup. */
export function OrganizationName() {
  const q = useQuery({
    queryKey: ["organization"],
    queryFn: () => admin.get<{ name?: string }>("/organization"),
    retry: false,
  });
  if (!q.data?.name) return null;
  return (
    <span
      className="mr-2 hidden max-w-48 truncate text-sm text-muted-foreground lg:inline"
      data-testid="organization-name"
    >
      {q.data.name}
    </span>
  );
}

function RouteFocus() {
  const { pathname: currentPath } = useLocation();
  const firstPath = useRef(currentPath);
  useEffect(() => {
    if (firstPath.current === currentPath) return;
    firstPath.current = currentPath;
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [currentPath]);
  return null;
}

function Shell() {
  const phrase = usePhrase();
  const { project, to } = useWorkspace();
  const navigate = useNavigate();
  const [rail, setRail] = useState<RailSection>("home");
  const [compact, setCompact] = useState(false);
  const [mobile, setMobile] = useState(false);
  const isMobile = useIsMobile();
  const handleCollapse = useCallback(() => setCompact(true), []);
  const handleCloseMobile = useCallback(() => setMobile(false), []);
  const [compose, setCompose] = useState<{
    open: boolean;
    prefill?: ComposePrefill;
    nonce: number;
  }>({ open: false, nonce: 0 });
  const composeCtx = useMemo<ComposeCtx>(
    () => ({ open: (prefill) => setCompose((c) => ({ open: true, prefill, nonce: c.nonce + 1 })) }),
    [],
  );
  useEffect(() => rememberWorkspace(project), [project]);
  return (
    <ComposeContext.Provider value={composeCtx}>
      <RouteFocus />
      <div className="min-h-screen bg-[var(--od-app-sidebar)] text-foreground">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-background focus:p-2"
        >
          {phrase("Skip to content")}
        </a>
        <aside
          aria-label={phrase("Workspace sidebar")}
          className={cn(
            "fixed inset-y-0 left-0 z-20 hidden bg-[var(--od-app-sidebar)] md:flex",
            compact ? "w-14" : "w-[18.5rem]",
          )}
        >
          {/* Left icon rail */}
          <div className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-border/60 py-3">
            <Link
              to={to("dashboard")}
              aria-label="Njiwa-Mail"
              title="Njiwa-Mail"
              className="mb-1 flex size-9 items-center justify-center rounded-xl transition-colors hover:bg-foreground/[0.06]"
            >
              <BrandIcon size={26} />
            </Link>
            {railItems.map(({ id, label, icon: Icon, defaultPath }) => {
              const active = rail === id;
              return (
                <button
                  key={id}
                  type="button"
                  title={phrase(label)}
                  aria-label={phrase(label)}
                  aria-pressed={active}
                  onClick={() => {
                    setRail(id);
                    if (compact) setCompact(false);
                    navigate(to(defaultPath));
                  }}
                  className={cn(
                    "grid size-10 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-foreground/[0.08] text-foreground"
                      : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
                  )}
                >
                  <Icon size={19} />
                </button>
              );
            })}
          </div>

          {/* Contextual workspace sidebar */}
          {!compact && (
            <div className="flex w-60 flex-col overflow-hidden">
              <Sidebar rail={rail} onCollapse={handleCollapse} />
            </div>
          )}
        </aside>

        <div
          className={cn("min-h-screen md:py-2 md:pr-2", compact ? "md:pl-14" : "md:pl-[18.5rem]")}
        >
          <div className="flex min-h-screen flex-col bg-background md:min-h-[calc(100vh-1rem)] md:rounded-2xl md:border md:border-border/70">
            <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-border/60 bg-background px-3 sm:px-6 md:rounded-t-2xl">
              <Sheet open={mobile} onOpenChange={setMobile}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="touch-target md:hidden"
                  aria-label={phrase("Open navigation")}
                  onClick={() => setMobile(true)}
                >
                  <Menu />
                </Button>
                <SheetContent
                  side="left"
                  className="w-72 overflow-y-auto bg-[var(--od-app-sidebar)] p-0"
                >
                  <SheetTitle className="sr-only">Njiwa-Mail</SheetTitle>
                  <SheetDescription className="sr-only">
                    {phrase("Choose a page to navigate to.")}
                  </SheetDescription>
                  <Sidebar rail="home" onNavigate={handleCloseMobile} />
                </SheetContent>
              </Sheet>
              {compact && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="hidden md:inline-flex"
                  aria-label={phrase("Toggle sidebar")}
                  aria-expanded={false}
                  onClick={() => setCompact(false)}
                >
                  <PanelLeft size={18} />
                </Button>
              )}
              <Breadcrumbs />
              <div className="ml-auto flex items-center gap-1">
                <OrganizationName />
                <GlobalSearch />
                <LanguageSwitcher />
                <ThemeToggle />
                {(compact || isMobile) && (
                  <>
                    <NotificationBell />
                    <UserMenu />
                  </>
                )}
              </div>
            </header>
            <main
              id="main"
              tabIndex={-1}
              className="mx-auto w-full max-w-7xl flex-1 p-4 outline-none sm:p-6 lg:p-8"
            >
              <Outlet />
            </main>
          </div>
        </div>
        {compose.open && (
          <Suspense fallback={null}>
            <ComposePanel
              key={compose.nonce}
              open={compose.open}
              prefill={compose.prefill}
              onOpenChange={(open) => setCompose((c) => ({ ...c, open }))}
            />
          </Suspense>
        )}
        <Suspense fallback={null}>
          <AgentWidget />
        </Suspense>
      </div>
    </ComposeContext.Provider>
  );
}

function NotFoundProject({ project }: { project: string }) {
  const phrase = usePhrase();
  return (
    <div className="grid min-h-screen place-items-center bg-background p-6 text-foreground">
      <div className="od-card max-w-md text-center">
        <h1 className="od-page-title">{phrase("Project not found")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {phrase("There is no project named")} <strong>{project}</strong>{" "}
          {phrase("or you cannot open it. Check the link, or pick a project you can use.")}
        </p>
        <Link
          to="/app?choose=1"
          className="mt-6 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          {phrase("Back to my projects")}
        </Link>
      </div>
    </div>
  );
}

/** Route element for the project workspace. Normal pages always use Live. */
export function WorkspaceRoute() {
  const { project = "" } = useParams();
  const env = "live";
  const info = useQuery({
    queryKey: ["ws", project, env, "context"],
    queryFn: () => admin.get(`/w/${encodeURIComponent(project)}/${env}/context`),
    retry: (n, e) => !(e instanceof AdminError && e.status === 404) && n < 1,
    staleTime: 30_000,
  });
  if (
    info.error instanceof AdminError &&
    info.error.status === 404 &&
    info.error.code === "project_not_found"
  )
    return <NotFoundProject project={project} />;
  if (info.error)
    return (
      <FirstRunShell>
        <ErrorState error={info.error} retry={() => info.refetch()} />
      </FirstRunShell>
    );
  return (
    <WorkspaceProvider project={project}>
      <Shell />
    </WorkspaceProvider>
  );
}

/** Preserve old environment URLs without restoring a global environment. */
export function LegacyWorkspaceRoute({ mode }: { mode: "live" | "sandbox" }) {
  const { project = "", "*": legacyPath = "" } = useParams();
  const rest = legacyPath.replace(/^sandbox(\/|$)/, "captures$1");
  const { search, hash } = useLocation();
  const params = new URLSearchParams(search);
  if (mode === "sandbox" && /^(messages|sent|scheduled|unknown|bulk|keys)(\/|$)/.test(rest))
    params.set("mode", "sandbox");
  return (
    <Navigate
      replace
      to={`/p/${encodeURIComponent(project)}/${rest || "dashboard"}${params.size ? "?" + params : ""}${hash}`}
    />
  );
}

/** Blank-state shell for the first-run screen (no projects yet). */
export function FirstRunShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex h-14 items-center gap-2 border-b px-4">
        <BrandIcon size={28} />
        <span className="font-[family-name:var(--od-font-wordmark)] font-bold">Njiwa-Mail</span>
        <div className="ml-auto flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>
      <main className="mx-auto max-w-3xl p-4 sm:p-8">{children}</main>
    </div>
  );
}

export { Empty };
