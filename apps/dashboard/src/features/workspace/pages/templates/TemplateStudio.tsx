import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  Heading1,
  Heading2,
  History,
  Home,
  Image as ImageIcon,
  KeyRound,
  LayoutGrid,
  MessageSquareText,
  Minus,
  MoreHorizontal,
  MoveVertical,
  PanelRightOpen,
  PenSquare,
  Plus,
  RectangleHorizontal,
  Send,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePhrase } from "@/features/i18n/i18n";
import { cn } from "@/lib/utils";
import { useSendingEnvironment, useWorkspace, useWsKey, type Env } from "../../context";
import { SendingMode } from "../../SendingMode";
import {
  ConfirmButton,
  DataState,
  emailOk,
  errorMessage,
  Field,
  inputClass,
  run,
  s,
  selectClass,
  StateBadge,
  textareaClass,
  Time,
  type Page,
  type Row,
} from "../../ui";
import { FIELD_ROW_KEYS, variableValue } from "../../variables";
import {
  compileVisualDoc,
  createBlock,
  createEmptyDoc,
  localeVisualOutOfSync,
  newBlockId,
  parseVisualDoc,
  TEMPLATE_PRESETS,
  type EmailBlock,
  type EmailBlockType,
  type PageStyle,
  type TemplatePreset,
  type VisualDoc,
} from "./template-blocks";
import { TemplateInspector, type VarSpec } from "./TemplateInspector";

export type Content = { subject: string; html: string; text: string };
export type Version = {
  version: number;
  style?: string;
  published_at: string | null;
  created_at: string;
  variable_schema: VarSpec[] | null;
  content: Record<string, Content>;
};
export type TemplateRecord = {
  default_sender?: string;
  id: string;
  slug: string;
  description: string;
  project: string | null;
  archived: boolean;
  versions: Version[];
};

const emptyContent: Content = { subject: "", html: "", text: "" };

function usedVars(c: Record<string, Content>) {
  const found = new Set<string>();
  for (const v of Object.values(c))
    for (const part of [v.subject, v.html, v.text])
      for (const m of part.matchAll(/\{\{\s*\.([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g)) found.add(m[1]);
  return [...found];
}

function downloadJson(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

const SLASH_COMMANDS: {
  type: EmailBlockType;
  label: string;
  hint: string;
  icon: typeof Type;
  level?: 1 | 2 | 3;
}[] = [
  { type: "heading", level: 1, label: "Heading 1", hint: "Large section title", icon: Heading1 },
  { type: "heading", level: 2, label: "Heading 2", hint: "Subheading", icon: Heading2 },
  { type: "text", label: "Text", hint: "Plain paragraph block", icon: Type },
  {
    type: "button",
    label: "Button",
    hint: "Call-to-action link button",
    icon: RectangleHorizontal,
  },
  { type: "image", label: "Image", hint: "Embed an image by URL", icon: ImageIcon },
  { type: "code", label: "Verification code", hint: "Highlighted OTP / code box", icon: KeyRound },
  {
    type: "callout",
    label: "Callout",
    hint: "Highlighted info or note box",
    icon: MessageSquareText,
  },
  { type: "divider", label: "Divider", hint: "Horizontal rule", icon: Minus },
  { type: "spacer", label: "Spacer", hint: "Vertical spacing", icon: MoveVertical },
];

export function TemplateStudio({
  id,
  onBack,
  onOpenStyles,
}: {
  id: string;
  onBack: () => void;
  onOpenStyles: () => void;
}) {
  const phrase = usePhrase();
  const { api, to } = useWorkspace();
  const [env, setEnv] = useState<Env>("live");
  const { api: testApi, key: testKey } = useSendingEnvironment(env);
  const key = useWsKey();
  const client = useQueryClient();

  const q = useQuery({
    queryKey: key("template", id),
    queryFn: () => api.get<TemplateRecord>(`/templates/${id}`),
  });
  const senders = useQuery({
    queryKey: testKey("senders"),
    queryFn: () => testApi.get<Page>("/senders?limit=100"),
  });
  const styles = useQuery({
    queryKey: key("template-styles"),
    queryFn: () => api.get<{ items: Row[] }>("/template-styles"),
  });

  const tpl = q.data;
  const draft = tpl?.versions.find((v) => !v.published_at);
  const latest = draft ?? tpl?.versions[0];
  const shared = tpl ? tpl.project === null : false;

  const [mode, setMode] = useState<"visual" | "code">("visual");
  const [locale, setLocale] = useState("en");
  const [newLang, setNewLang] = useState("");
  const [style, setStyle] = useState("");
  const [content, setContent] = useState<Record<string, Content>>({ en: { ...emptyContent } });
  const [docsByLocale, setDocsByLocale] = useState<Record<string, VisualDoc>>({
    en: createEmptyDoc(),
  });
  const [schema, setSchema] = useState<VarSpec[]>([]);
  const [dirty, setDirty] = useState(false);
  const dirtyRef = useRef(false);
  dirtyRef.current = dirty;
  const editSeq = useRef(0);
  const [busy, setBusy] = useState(false);
  const markDirty = () => {
    dirtyRef.current = true;
    editSeq.current += 1;
    setDirty(true);
  };

  // Studio UI states
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<"style" | "variables">("style");
  const [showReplyTo, setShowReplyTo] = useState(false);
  const [showPreviewText, setShowPreviewText] = useState(false);
  const [slashQuery, setSlashQuery] = useState("");
  const [slashOpen, setSlashOpen] = useState(false);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [addLangOpen, setAddLangOpen] = useState(false);
  const htmlUploadRef = useRef<HTMLInputElement>(null);

  // Preview & test send states
  const [sample, setSample] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<Content | null>(null);
  const [previewError, setPreviewError] = useState("");
  const [testTo, setTestTo] = useState("");

  // Sync loaded template version into local state
  useEffect(() => {
    if (!latest) return;
    // A refetch after save, sender changes, or archive must not replace edits
    // that are still only in the editor.
    if (dirtyRef.current) return;
    const loadedContent: Record<string, Content> = { en: { ...emptyContent }, ...latest.content };
    setContent(loadedContent);
    setSchema(latest.variable_schema ?? []);
    setStyle(latest.style ?? "");

    const parsedDocs: Record<string, VisualDoc> = {};
    let hasRawOnlyEn = false;
    for (const [loc, c] of Object.entries(loadedContent)) {
      const parsed = parseVisualDoc(c.html ?? "");
      if (parsed) {
        parsedDocs[loc] = parsed;
      } else if (!(c.html ?? "").trim() && !(c.text ?? "").trim()) {
        parsedDocs[loc] = createEmptyDoc();
      } else {
        // Legacy or raw HTML template — keep empty visual doc and default to code mode on en
        parsedDocs[loc] = createEmptyDoc();
        if (loc === "en") hasRawOnlyEn = true;
      }
    }
    setDocsByLocale(parsedDocs);
    setShowPreviewText(Boolean(parsedDocs.en?.previewText));
    setShowReplyTo(Boolean(parsedDocs.en?.replyTo));
    const active = loadedContent.en ?? emptyContent;
    const drifted = localeVisualOutOfSync(active.html, active.text);
    setMode(hasRawOnlyEn || drifted ? "code" : "visual");
    setSelectedBlockId(null);
    dirtyRef.current = false;
    setDirty(false);
  }, [latest]);

  const currentDoc = docsByLocale[locale] ?? createEmptyDoc();
  const currentContent = content[locale] ?? emptyContent;
  const visualOutOfSync = localeVisualOutOfSync(currentContent.html, currentContent.text);
  useEffect(() => {
    if (visualOutOfSync) setMode("code");
  }, [visualOutOfSync]);
  const languages = useMemo(
    () => ["en", ...Object.keys(content).filter((l) => l !== "en")],
    [content],
  );

  const used = useMemo(() => usedVars(content), [content]);
  const declared = new Set(schema.map((v) => v.name));
  const hasFields = schema.some((v) => v.type === "fields");
  const undeclared = used.filter((v) => !declared.has(v) && !(hasFields && FIELD_ROW_KEYS.has(v)));
  const missingSample = schema.filter((v) => v.required && !sample[v.name]).map((v) => v.name);
  const versionForPreview = draft?.version ?? latest?.version;

  // Live server preview when preview modal is open
  useEffect(() => {
    if (!previewOpen || !versionForPreview) return;
    const timer = setTimeout(async () => {
      const vars: Record<string, unknown> = {};
      for (const v of schema)
        if (sample[v.name]) vars[v.name] = variableValue(v.type, sample[v.name]);
      try {
        setPreview(
          await api.send<Content>(
            `/templates/${id}/versions/${versionForPreview}/preview`,
            "POST",
            { locale, variables: vars },
          ),
        );
        setPreviewError("");
      } catch (e) {
        setPreview(null);
        setPreviewError(errorMessage(e));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [previewOpen, api, id, versionForPreview, locale, sample, schema, q.dataUpdatedAt]);

  const commitDoc = (nextDoc: VisualDoc) => {
    // Code-view edits can leave a studio marker whose compiled canvas is stale.
    // Recompiling that canvas would wipe the hand-edited HTML or text.
    if (localeVisualOutOfSync(content[locale]?.html, content[locale]?.text)) return;
    const compiled = compileVisualDoc(nextDoc);
    setDocsByLocale((prev) => ({ ...prev, [locale]: nextDoc }));
    setContent((prev) => ({
      ...prev,
      [locale]: { ...(prev[locale] ?? emptyContent), html: compiled.html, text: compiled.text },
    }));
    markDirty();
  };

  const updateContentField = (field: keyof Content, value: string) => {
    setContent((prev) => ({
      ...prev,
      [locale]: { ...(prev[locale] ?? emptyContent), [field]: value },
    }));
    markDirty();
  };

  const updatePage = (patch: Partial<PageStyle>) => {
    commitDoc({ ...currentDoc, page: { ...currentDoc.page, ...patch } });
  };

  const addBlock = (type: EmailBlockType, opts?: { level?: 1 | 2 | 3; text?: string }) => {
    const blk = createBlock(type);
    if (blk.type === "heading" && opts?.level) blk.level = opts.level;
    if ((blk.type === "text" || blk.type === "heading") && opts?.text !== undefined) {
      blk.text = opts.text;
    }
    const nextBlocks = [...currentDoc.blocks, blk];
    commitDoc({ ...currentDoc, blocks: nextBlocks });
    setSelectedBlockId(blk.id);
    setInspectorTab("style");
    setMode("visual");
  };

  const updateBlock = (blockId: string, patch: Partial<EmailBlock>) => {
    const nextBlocks = currentDoc.blocks.map((b) =>
      b.id === blockId ? ({ ...b, ...patch } as EmailBlock) : b,
    );
    commitDoc({ ...currentDoc, blocks: nextBlocks });
  };

  const moveBlock = (blockId: string, dir: -1 | 1) => {
    const idx = currentDoc.blocks.findIndex((b) => b.id === blockId);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= currentDoc.blocks.length) return;
    const next = [...currentDoc.blocks];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    commitDoc({ ...currentDoc, blocks: next });
  };

  const duplicateBlock = (blockId: string) => {
    const idx = currentDoc.blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const copy = { ...currentDoc.blocks[idx], id: newBlockId() } as EmailBlock;
    const next = [...currentDoc.blocks];
    next.splice(idx + 1, 0, copy);
    commitDoc({ ...currentDoc, blocks: next });
    setSelectedBlockId(copy.id);
  };

  const deleteBlock = (blockId: string) => {
    commitDoc({ ...currentDoc, blocks: currentDoc.blocks.filter((b) => b.id !== blockId) });
    if (selectedBlockId === blockId) setSelectedBlockId(null);
  };

  const insertVariable = (varName: string) => {
    const token = `{{.${varName}}}`;
    if (mode === "code") {
      updateContentField("html", (currentContent.html ?? "") + token);
      return;
    }
    const target = currentDoc.blocks.find((b) => b.id === selectedBlockId);
    if (
      target &&
      (target.type === "text" || target.type === "heading" || target.type === "callout")
    ) {
      updateBlock(target.id, { text: target.text + token });
      return;
    }
    if (target && target.type === "code") {
      updateBlock(target.id, { value: token });
      return;
    }
    addBlock("text", { text: token });
  };

  const applyPreset = (preset: TemplatePreset) => {
    const doc = preset.doc();
    const compiled = compileVisualDoc(doc);
    setDocsByLocale((prev) => ({ ...prev, [locale]: doc }));
    setContent((prev) => ({
      ...prev,
      [locale]: { subject: preset.subject, html: compiled.html, text: compiled.text },
    }));
    // Merge preset variables into schema without duplicating existing names
    setSchema((prev) => {
      const existing = new Set(prev.map((v) => v.name));
      const added = preset.variables.filter((v) => !existing.has(v.name));
      return [...prev, ...added];
    });
    setShowPreviewText(Boolean(doc.previewText));
    setSelectedBlockId(null);
    setMode("visual");
    markDirty();
    setPresetsOpen(false);
  };

  const handleUploadHtml = async (file?: File) => {
    if (!file) return;
    const raw = await file.text();
    updateContentField("html", raw);
    setMode("code");
  };

  const addLanguage = () => {
    const l = newLang.trim().toLowerCase().replace("_", "-");
    if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(l)) return;
    if (!content[l]) setContent((prev) => ({ ...prev, [l]: { ...emptyContent } }));
    if (!docsByLocale[l]) setDocsByLocale((prev) => ({ ...prev, [l]: createEmptyDoc() }));
    setLocale(l);
    setNewLang("");
    setAddLangOpen(false);
  };

  const refresh = () => {
    client.invalidateQueries({ queryKey: key("template", id) });
    client.invalidateQueries({ queryKey: key("templates") });
  };

  const saveDraft = async (): Promise<boolean> => {
    const seq = editSeq.current;
    setBusy(true);
    const c: Record<string, Content> = { en: content.en };
    for (const [l, v] of Object.entries(content))
      if (l !== "en" && (v.subject || v.text || v.html)) c[l] = v;
    const ok = await run(
      () =>
        api.send(`/templates/${id}/draft`, "PUT", { variable_schema: schema, content: c, style }),
      phrase("Draft saved."),
    );
    setBusy(false);
    if (ok) {
      if (editSeq.current === seq) {
        dirtyRef.current = false;
        setDirty(false);
      }
      refresh();
      return true;
    }
    return false;
  };

  const publishVersion = async () => {
    if (dirty) {
      const saved = await saveDraft();
      if (!saved) return;
    }
    const fresh = await api.get<TemplateRecord>(`/templates/${id}`);
    const latestDraft = fresh.versions.find((v) => !v.published_at);
    if (!latestDraft) return;
    await run(
      () => api.send(`/templates/${id}/versions/${latestDraft.version}/publish`, "POST"),
      `${phrase("Published version")} ${latestDraft.version}.`,
    );
    refresh();
  };

  const updateDefaultSender = async (email: string) => {
    await run(
      () => api.send(`/templates/${id}`, "PATCH", { default_sender: email }),
      email ? `${phrase("Sender saved")}: ${email}` : phrase("Default sender cleared."),
    );
    refresh();
  };

  const verified = (senders.data?.items ?? []).filter(
    (x) => x.status === "verified" && !x.disabled_at,
  );
  const selectedBlock = currentDoc.blocks.find((b) => b.id === selectedBlockId) ?? null;

  const filteredSlash = SLASH_COMMANDS.filter((c) => {
    const qStr = slashQuery.replace(/^\//, "").trim().toLowerCase();
    if (!qStr) return true;
    return c.label.toLowerCase().includes(qStr) || c.hint.toLowerCase().includes(qStr);
  });

  return (
    <DataState q={q}>
      {(t) => (
        <div className="flex min-h-[calc(100vh-7rem)] flex-col overflow-hidden rounded-2xl border border-border/80 bg-[#0b0c0e] text-zinc-100 shadow-sm">
          {/* Top Studio Header Bar */}
          <header className="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-3 sm:px-4">
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <button
                type="button"
                onClick={onBack}
                className="text-zinc-400 transition hover:text-white"
              >
                {phrase("Templates")}
              </button>
              <span className="text-zinc-600">/</span>
              <span className="truncate font-semibold text-zinc-100">{t.slug}</span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                {draft
                  ? phrase("Draft")
                  : latest?.published_at
                    ? `v${latest.version}`
                    : phrase("Draft")}
              </span>
              {shared && (
                <span className="rounded-md bg-blue-500/20 px-2 py-0.5 text-[11px] font-medium text-blue-300">
                  {phrase("shared")}
                </span>
              )}
              {t.archived && (
                <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                  {phrase("archived")}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Language picker */}
              <Popover open={addLangOpen} onOpenChange={setAddLangOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="hidden h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10 sm:inline-flex"
                  >
                    <span>
                      {locale === "en" ? "English" : locale === "sw" ? "Kiswahili" : locale}
                    </span>
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-56 p-2">
                  <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
                    {phrase("Language")}
                  </p>
                  <div className="space-y-0.5">
                    {languages.map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => {
                          setLocale(l);
                          const next = content[l] ?? emptyContent;
                          if (localeVisualOutOfSync(next.html, next.text)) setMode("code");
                          setAddLangOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted",
                          locale === l && "bg-muted font-semibold",
                        )}
                      >
                        <span>{l === "en" ? "English" : l === "sw" ? "Kiswahili" : l}</span>
                      </button>
                    ))}
                  </div>
                  {!shared && (
                    <div className="mt-2 flex gap-1 border-t pt-2">
                      <input
                        aria-label={phrase("Add a language")}
                        className={inputClass + " h-8 text-xs"}
                        placeholder="sw, fr…"
                        value={newLang}
                        onChange={(e) => setNewLang(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addLanguage()}
                      />
                      <Button size="sm" variant="outline" onClick={addLanguage}>
                        <Plus size={14} />
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>

              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
              >
                <Eye size={14} />
                <span className="hidden sm:inline">{phrase("Preview")}</span>
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={phrase("More actions")}
                    className="grid size-8 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <MoreHorizontal size={15} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuItem onSelect={() => setHistoryOpen(true)}>
                    <History size={14} className="mr-2" />
                    {phrase("Version history")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={onOpenStyles}>
                    <FileCode2 size={14} className="mr-2" />
                    {phrase("Stylesheets")}
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to={to(`messages?template=${encodeURIComponent(t.slug)}`)}>
                      <Send size={14} className="mr-2" />
                      {phrase("Messages sent with it")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={async () => {
                      try {
                        const bundle = await api.get<unknown>(`/templates/${id}/export`);
                        downloadJson(
                          `${t.slug}.njiwa-template.json`,
                          JSON.stringify(bundle, null, 2),
                        );
                      } catch (e) {
                        window.alert(errorMessage(e));
                      }
                    }}
                  >
                    <Download size={14} className="mr-2" />
                    {phrase("Export")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={async () => {
                      const slug = window.prompt(phrase("Slug for the copy"), `${t.slug}-copy`);
                      if (!slug) return;
                      const r = await run(
                        () =>
                          api.send<{ id: string }>(`/templates/${id}/duplicate`, "POST", { slug }),
                        phrase("Template duplicated."),
                      );
                      if (r) client.invalidateQueries({ queryKey: key("templates") });
                    }}
                  >
                    <Copy size={14} className="mr-2" />
                    {phrase("Duplicate")}
                  </DropdownMenuItem>
                  {!shared && (
                    <DropdownMenuItem
                      onSelect={async () => {
                        await run(
                          () => api.send(`/templates/${id}`, "PATCH", { archived: !t.archived }),
                          t.archived ? phrase("Restored.") : phrase("Archived."),
                        );
                        refresh();
                      }}
                    >
                      {t.archived ? phrase("Restore") : phrase("Archive")}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {!shared && dirty && (
                <button
                  type="button"
                  disabled={busy || undeclared.length > 0}
                  onClick={() => void saveDraft()}
                  className="inline-flex h-8 items-center rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-medium text-white transition hover:bg-white/15 disabled:opacity-40"
                >
                  {phrase("Save draft")}
                </button>
              )}

              {!shared && (draft || dirty) && (
                <ConfirmButton
                  size="sm"
                  destructive={false}
                  title={
                    draft ? `${phrase("Publish")} v${draft.version}?` : `${phrase("Publish")}?`
                  }
                  description={phrase(
                    "Published versions can never be changed. Applications that do not pin a version start using it at once.",
                  )}
                  confirm="Publish"
                  onConfirm={publishVersion}
                >
                  {phrase("Publish")}
                </ConfirmButton>
              )}
            </div>
          </header>

          {/* Studio Body: Left mini-rail + Center white canvas + Right floating inspector */}
          <div className="flex flex-1 overflow-hidden">
            {/* Far-left mode rail */}
            <div className="flex w-11 shrink-0 flex-col items-center gap-2 py-3">
              <button
                type="button"
                title={phrase("Templates")}
                aria-label={phrase("Templates")}
                onClick={onBack}
                className="grid size-8 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
              >
                <Home size={16} />
              </button>
              <button
                type="button"
                title={phrase("Visual editor")}
                aria-label={phrase("Visual editor")}
                aria-pressed={mode === "visual"}
                disabled={visualOutOfSync}
                onClick={() => {
                  if (visualOutOfSync) return;
                  setMode("visual");
                }}
                className={cn(
                  "grid size-8 place-items-center rounded-lg transition",
                  mode === "visual"
                    ? "bg-white/15 text-white"
                    : "text-zinc-400 hover:bg-white/10 hover:text-white",
                )}
              >
                <PenSquare size={16} />
              </button>
              <button
                type="button"
                title={phrase("Code view")}
                aria-label={phrase("Code view")}
                aria-pressed={mode === "code"}
                onClick={() => setMode("code")}
                className={cn(
                  "grid size-8 place-items-center rounded-lg transition",
                  mode === "code"
                    ? "bg-white/15 text-white"
                    : "text-zinc-400 hover:bg-white/10 hover:text-white",
                )}
              >
                <Code2 size={16} />
              </button>
            </div>

            {/* White Rounded Workspace Canvas */}
            <div className="relative flex flex-1 overflow-hidden rounded-tl-2xl bg-white text-zinc-900">
              {/* Floating Left Block-Insert Pill (visual mode) */}
              {mode === "visual" && !shared && (
                <div className="absolute left-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-full border border-white/10 bg-[#0d0e11] p-1.5 text-zinc-300 shadow-lg sm:flex">
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        title={phrase("Add text")}
                        aria-label={phrase("Add text")}
                        className="grid size-8 place-items-center rounded-full transition hover:bg-white/15 hover:text-white"
                      >
                        <Type size={15} />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent side="right" align="center" className="w-44 p-1.5">
                      <button
                        type="button"
                        onClick={() => addBlock("heading", { level: 1 })}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-muted"
                      >
                        <Heading1 size={14} /> Heading 1
                      </button>
                      <button
                        type="button"
                        onClick={() => addBlock("heading", { level: 2 })}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-muted"
                      >
                        <Heading2 size={14} /> Heading 2
                      </button>
                      <button
                        type="button"
                        onClick={() => addBlock("text")}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-muted"
                      >
                        <Type size={14} /> Paragraph
                      </button>
                    </PopoverContent>
                  </Popover>

                  <button
                    type="button"
                    title={phrase("Add image")}
                    aria-label={phrase("Add image")}
                    onClick={() => addBlock("image")}
                    className="grid size-8 place-items-center rounded-full transition hover:bg-white/15 hover:text-white"
                  >
                    <ImageIcon size={15} />
                  </button>

                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        title={phrase("Add block")}
                        aria-label={phrase("Add block")}
                        className="grid size-8 place-items-center rounded-full transition hover:bg-white/15 hover:text-white"
                      >
                        <LayoutGrid size={15} />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent side="right" align="center" className="w-48 p-1.5">
                      {(["button", "code", "callout", "divider", "spacer"] as const).map((bt) => {
                        const cmd = SLASH_COMMANDS.find((c) => c.type === bt)!;
                        const Icon = cmd.icon;
                        return (
                          <button
                            key={bt}
                            type="button"
                            onClick={() => addBlock(bt)}
                            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-muted"
                          >
                            <Icon size={14} /> {cmd.label}
                          </button>
                        );
                      })}
                    </PopoverContent>
                  </Popover>

                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        title={phrase("Insert variable")}
                        aria-label={phrase("Insert variable")}
                        className="grid size-8 place-items-center rounded-full font-mono text-xs transition hover:bg-white/15 hover:text-white"
                      >
                        (x)
                      </button>
                    </PopoverTrigger>
                    <PopoverContent side="right" align="center" className="w-52 p-2">
                      <p className="mb-1.5 px-1 text-xs font-medium text-muted-foreground">
                        {phrase("Insert variable")}
                      </p>
                      {schema.length === 0 ? (
                        <p className="px-1 py-1 text-xs text-muted-foreground">
                          {phrase("No variables yet.")}
                        </p>
                      ) : (
                        <div className="space-y-0.5">
                          {schema
                            .filter((v) => v.name)
                            .map((v) => (
                              <button
                                key={v.name}
                                type="button"
                                onClick={() => insertVariable(v.name)}
                                className="flex w-full items-center justify-between rounded-md px-2 py-1.5 font-mono text-xs hover:bg-muted"
                              >
                                <span>
                                  {"{{."}
                                  {v.name}
                                  {"}}"}
                                </span>
                                <span className="font-sans text-[10px] text-muted-foreground">
                                  {v.type}
                                </span>
                              </button>
                            ))}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setInspectorOpen(true);
                          setInspectorTab("variables");
                        }}
                        className="mt-1.5 flex w-full items-center gap-1 border-t pt-1.5 text-xs font-medium text-primary hover:underline"
                      >
                        <Plus size={12} /> {phrase("Manage variables")}
                      </button>
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              {/* Scrollable Main Canvas */}
              <div
                className="flex-1 overflow-y-auto px-4 py-6 sm:px-16"
                onClick={() => setSelectedBlockId(null)}
              >
                {shared && (
                  <div className="mx-auto mb-4 max-w-2xl rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900">
                    {phrase(
                      "Shared templates are read-only here. Duplicate it to change it for this project.",
                    )}
                  </div>
                )}

                {undeclared.length > 0 && (
                  <div className="mx-auto mb-4 flex max-w-2xl items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    <span>
                      {phrase("Used but not declared:")}{" "}
                      <strong className="font-mono">{undeclared.join(", ")}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInspectorOpen(true);
                        setInspectorTab("variables");
                      }}
                      className="font-semibold underline"
                    >
                      {phrase("Variables")}
                    </button>
                  </div>
                )}

                {/* Email Header Fields (From, Reply-To, Subject, Preview text) */}
                <div
                  className="mx-auto max-w-2xl border-b border-zinc-200 pb-3 text-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex flex-wrap items-center gap-3 py-1.5">
                    <span className="w-16 shrink-0 text-xs font-medium text-zinc-500">
                      {phrase("From")}
                    </span>
                    <select
                      disabled={shared}
                      aria-label={phrase("From")}
                      value={t.default_sender ?? ""}
                      onChange={(e) => void updateDefaultSender(e.target.value)}
                      className="min-w-0 flex-1 bg-transparent text-sm text-zinc-800 outline-none"
                    >
                      <option value="">{phrase("Project default sender")}</option>
                      {verified.map((snd) => (
                        <option key={s(snd.id)} value={s(snd.email)}>
                          {s(snd.email)}
                        </option>
                      ))}
                    </select>
                    {!visualOutOfSync && (
                      <button
                        type="button"
                        onClick={() => setShowReplyTo((v) => !v)}
                        className="text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
                      >
                        Reply-To
                      </button>
                    )}
                  </div>

                  {showReplyTo && !visualOutOfSync && (
                    <div className="flex items-center gap-3 border-t border-zinc-100 py-1.5">
                      <span className="w-16 shrink-0 text-xs font-medium text-zinc-500">
                        Reply-To
                      </span>
                      <input
                        disabled={shared}
                        value={currentDoc.replyTo ?? ""}
                        onChange={(e) => commitDoc({ ...currentDoc, replyTo: e.target.value })}
                        placeholder="support@example.com"
                        className="min-w-0 flex-1 bg-transparent text-sm text-zinc-800 outline-none placeholder:text-zinc-400"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-3 border-t border-zinc-100 py-1.5">
                    <span className="w-16 shrink-0 text-xs font-medium text-zinc-500">
                      {phrase("Subject")}
                    </span>
                    <input
                      disabled={shared}
                      aria-label={phrase("Subject")}
                      value={currentContent.subject}
                      onChange={(e) => updateContentField("subject", e.target.value)}
                      placeholder={phrase("Write a subject line…")}
                      className="min-w-0 flex-1 bg-transparent text-sm font-medium text-zinc-900 outline-none placeholder:text-zinc-400"
                    />
                    {!visualOutOfSync && (
                      <button
                        type="button"
                        onClick={() => setShowPreviewText((v) => !v)}
                        className="shrink-0 text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
                      >
                        {phrase("Preview text")}
                      </button>
                    )}
                  </div>

                  {showPreviewText && !visualOutOfSync && (
                    <div className="flex items-center gap-3 border-t border-zinc-100 py-1.5">
                      <span className="w-16 shrink-0 text-xs font-medium text-zinc-500">
                        {phrase("Preview")}
                      </span>
                      <input
                        disabled={shared}
                        value={currentDoc.previewText ?? ""}
                        onChange={(e) => commitDoc({ ...currentDoc, previewText: e.target.value })}
                        placeholder={phrase("Short summary shown in inbox list…")}
                        className="min-w-0 flex-1 bg-transparent text-sm text-zinc-700 outline-none placeholder:text-zinc-400"
                      />
                    </div>
                  )}
                </div>

                {/* Visual Editor Canvas */}
                {mode === "visual" ? (
                  <div className="mx-auto mt-4 max-w-3xl">
                    <div
                      className="min-h-[26rem] rounded-xl transition-colors"
                      style={{
                        backgroundColor: currentDoc.page.pageBg || "#ffffff",
                        padding: `${currentDoc.page.pagePadding}px`,
                      }}
                    >
                      <div
                        className={cn(
                          "transition-all",
                          currentDoc.page.bodyAlign === "center" && "mx-auto",
                          currentDoc.page.bodyAlign === "right" && "ml-auto",
                        )}
                        style={{
                          maxWidth: `${currentDoc.page.bodyWidth}px`,
                          minHeight:
                            currentDoc.page.bodyHeight && currentDoc.page.bodyHeight !== "auto"
                              ? `${currentDoc.page.bodyHeight}px`
                              : undefined,
                          backgroundColor: currentDoc.page.bodyBg || "#ffffff",
                          color: currentDoc.page.textColor || "#111827",
                          padding: `${currentDoc.page.bodyPadding}px`,
                          marginTop: `${currentDoc.page.bodyMargin}px`,
                          marginBottom: `${currentDoc.page.bodyMargin}px`,
                          borderRadius: `${currentDoc.page.borderRadius}px`,
                        }}
                      >
                        {/* Empty Canvas Starter (matches Resend screenshot) */}
                        {currentDoc.blocks.length === 0 ? (
                          <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
                            <div className="relative">
                              <input
                                disabled={shared}
                                value={slashQuery}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setSlashQuery(v);
                                  setSlashOpen(v.startsWith("/"));
                                }}
                                onPaste={(e) => {
                                  const pasted = e.clipboardData.getData("text/plain");
                                  if (/<[a-z][\s\S]*>/i.test(pasted)) {
                                    e.preventDefault();
                                    updateContentField("html", pasted);
                                    setMode("code");
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Escape") setSlashOpen(false);
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    if (slashOpen && filteredSlash[0]) {
                                      addBlock(filteredSlash[0].type, {
                                        level: filteredSlash[0].level,
                                      });
                                    } else if (slashQuery.trim()) {
                                      addBlock("text", { text: slashQuery });
                                    } else {
                                      addBlock("text", { text: "" });
                                    }
                                    setSlashQuery("");
                                    setSlashOpen(false);
                                  }
                                }}
                                placeholder={phrase("Press '/' for commands, or start typing…")}
                                className="w-full rounded-md bg-blue-50/70 px-2.5 py-2 text-sm text-zinc-800 outline-none placeholder:text-zinc-400 focus:bg-blue-50"
                              />
                              {slashOpen && filteredSlash.length > 0 && (
                                <div className="absolute left-0 top-full z-20 mt-1.5 w-64 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg">
                                  {filteredSlash.map((cmd) => {
                                    const Icon = cmd.icon;
                                    return (
                                      <button
                                        key={cmd.label}
                                        type="button"
                                        onClick={() => {
                                          addBlock(cmd.type, { level: cmd.level });
                                          setSlashQuery("");
                                          setSlashOpen(false);
                                        }}
                                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-zinc-100"
                                      >
                                        <span className="grid size-6 shrink-0 place-items-center rounded bg-zinc-100 text-zinc-700">
                                          <Icon size={13} />
                                        </span>
                                        <span className="min-w-0">
                                          <span className="block font-medium text-zinc-900">
                                            {cmd.label}
                                          </span>
                                          <span className="block truncate text-[11px] text-zinc-500">
                                            {cmd.hint}
                                          </span>
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {!shared && (
                              <div className="space-y-2 pt-1 text-sm text-zinc-400">
                                <button
                                  type="button"
                                  onClick={() => setPresetsOpen(true)}
                                  className="flex items-center gap-2 rounded-md px-1 py-1 text-left transition hover:text-zinc-800"
                                >
                                  <Sparkles size={14} />
                                  <span>{phrase("Pick a template")}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => htmlUploadRef.current?.click()}
                                  className="flex items-center gap-2 rounded-md px-1 py-1 text-left transition hover:text-zinc-800"
                                >
                                  <Upload size={14} />
                                  <span>{phrase("Upload HTML")}</span>
                                  <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
                                    Ctrl V
                                  </kbd>
                                </button>
                                <input
                                  ref={htmlUploadRef}
                                  type="file"
                                  accept=".html,.htm,text/html"
                                  className="hidden"
                                  onChange={(e) => void handleUploadHtml(e.target.files?.[0])}
                                />
                              </div>
                            )}
                          </div>
                        ) : (
                          /* Rendered Visual Blocks */
                          <div className="space-y-2">
                            {currentDoc.blocks.map((b, idx) => {
                              const isSelected = selectedBlockId === b.id;
                              return (
                                <div
                                  key={b.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBlockId(b.id);
                                    setInspectorTab("style");
                                  }}
                                  className={cn(
                                    "group relative rounded-lg px-2 py-1 transition",
                                    isSelected
                                      ? "ring-2 ring-blue-500/80"
                                      : "hover:ring-1 hover:ring-zinc-300",
                                  )}
                                >
                                  {isSelected && !shared && (
                                    <div className="absolute -top-7 right-1 z-10 flex items-center gap-0.5 rounded-lg border border-white/10 bg-[#0d0e11] p-0.5 text-zinc-300 shadow">
                                      <button
                                        type="button"
                                        disabled={idx === 0}
                                        aria-label={phrase("Move up")}
                                        onClick={() => moveBlock(b.id, -1)}
                                        className="rounded p-1 hover:bg-white/15 disabled:opacity-30"
                                      >
                                        <ArrowUp size={12} />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={idx === currentDoc.blocks.length - 1}
                                        aria-label={phrase("Move down")}
                                        onClick={() => moveBlock(b.id, 1)}
                                        className="rounded p-1 hover:bg-white/15 disabled:opacity-30"
                                      >
                                        <ArrowDown size={12} />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={phrase("Duplicate")}
                                        onClick={() => duplicateBlock(b.id)}
                                        className="rounded p-1 hover:bg-white/15"
                                      >
                                        <Copy size={12} />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={phrase("Delete")}
                                        onClick={() => deleteBlock(b.id)}
                                        className="rounded p-1 text-red-400 hover:bg-white/15"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    </div>
                                  )}

                                  {b.type === "heading" && (
                                    <input
                                      disabled={shared}
                                      value={b.text}
                                      onChange={(e) => updateBlock(b.id, { text: e.target.value })}
                                      style={{
                                        textAlign: b.align,
                                        color: b.color || currentDoc.page.textColor,
                                        fontSize: b.level === 1 ? 26 : b.level === 2 ? 20 : 17,
                                      }}
                                      className="w-full bg-transparent font-bold leading-snug outline-none"
                                    />
                                  )}

                                  {b.type === "text" && (
                                    <textarea
                                      disabled={shared}
                                      rows={Math.max(1, b.text.split("\n").length)}
                                      value={b.text}
                                      onChange={(e) => updateBlock(b.id, { text: e.target.value })}
                                      style={{
                                        textAlign: b.align,
                                        color: b.color || currentDoc.page.textColor,
                                        fontSize: b.fontSize,
                                      }}
                                      className="w-full resize-none bg-transparent leading-relaxed outline-none"
                                    />
                                  )}

                                  {b.type === "button" && (
                                    <div style={{ textAlign: b.align }} className="py-1.5">
                                      <span
                                        style={{
                                          backgroundColor: b.bgColor,
                                          color: b.textColor,
                                          borderRadius: `${b.borderRadius}px`,
                                        }}
                                        className="inline-block px-5 py-2.5 text-sm font-semibold"
                                      >
                                        {b.label || "Button"}
                                      </span>
                                    </div>
                                  )}

                                  {b.type === "image" && (
                                    <div style={{ textAlign: b.align }} className="py-1">
                                      {b.src.trim() ? (
                                        <img
                                          src={b.src}
                                          alt={b.alt}
                                          style={{
                                            width: `${b.width}px`,
                                            borderRadius: `${b.borderRadius}px`,
                                          }}
                                          className="inline-block max-w-full"
                                        />
                                      ) : (
                                        <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 py-8 text-xs text-zinc-500">
                                          <ImageIcon size={20} />
                                          <span>{phrase("Set image URL in the right panel")}</span>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {b.type === "divider" && (
                                    <hr
                                      style={{
                                        borderColor: b.color,
                                        marginTop: `${b.marginY}px`,
                                        marginBottom: `${b.marginY}px`,
                                      }}
                                      className="border-t"
                                    />
                                  )}

                                  {b.type === "spacer" && (
                                    <div
                                      style={{ height: `${b.height}px` }}
                                      className="flex items-center justify-center text-[10px] text-zinc-400"
                                    >
                                      {isSelected ? `${b.height}px` : null}
                                    </div>
                                  )}

                                  {b.type === "callout" && (
                                    <div
                                      style={{
                                        backgroundColor: b.bgColor,
                                        borderColor: b.borderColor,
                                        color: b.textColor,
                                      }}
                                      className="rounded-lg border px-4 py-3 text-sm"
                                    >
                                      {b.title && <p className="mb-1 font-semibold">{b.title}</p>}
                                      <textarea
                                        disabled={shared}
                                        rows={Math.max(1, b.text.split("\n").length)}
                                        value={b.text}
                                        onChange={(e) =>
                                          updateBlock(b.id, { text: e.target.value })
                                        }
                                        className="w-full resize-none bg-transparent leading-relaxed outline-none"
                                      />
                                    </div>
                                  )}

                                  {b.type === "code" && (
                                    <div
                                      style={{ textAlign: b.align }}
                                      className="my-1 rounded-xl bg-zinc-100 p-4"
                                    >
                                      {b.label && (
                                        <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                                          {b.label}
                                        </p>
                                      )}
                                      <p className="font-mono text-2xl font-bold tracking-[0.18em] text-zinc-900">
                                        {b.value}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              );
                            })}

                            {/* Quick slash-insert bar at the bottom of blocks */}
                            {!shared && (
                              <div className="relative pt-2" onClick={(e) => e.stopPropagation()}>
                                <input
                                  value={slashQuery}
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    setSlashQuery(v);
                                    setSlashOpen(v.startsWith("/"));
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Escape") setSlashOpen(false);
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      if (slashOpen && filteredSlash[0]) {
                                        addBlock(filteredSlash[0].type, {
                                          level: filteredSlash[0].level,
                                        });
                                      } else if (slashQuery.trim()) {
                                        addBlock("text", { text: slashQuery });
                                      }
                                      setSlashQuery("");
                                      setSlashOpen(false);
                                    }
                                  }}
                                  placeholder={phrase("Press '/' to add a block…")}
                                  className="w-full rounded-md px-2 py-1.5 text-sm text-zinc-700 outline-none placeholder:text-zinc-400 hover:bg-zinc-100/70 focus:bg-zinc-100/80"
                                />
                                {slashOpen && filteredSlash.length > 0 && (
                                  <div className="absolute left-0 bottom-full z-20 mb-1.5 w-64 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg">
                                    {filteredSlash.map((cmd) => {
                                      const Icon = cmd.icon;
                                      return (
                                        <button
                                          key={cmd.label}
                                          type="button"
                                          onClick={() => {
                                            addBlock(cmd.type, { level: cmd.level });
                                            setSlashQuery("");
                                            setSlashOpen(false);
                                          }}
                                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-zinc-100"
                                        >
                                          <span className="grid size-6 shrink-0 place-items-center rounded bg-zinc-100 text-zinc-700">
                                            <Icon size={13} />
                                          </span>
                                          <span className="min-w-0">
                                            <span className="block font-medium text-zinc-900">
                                              {cmd.label}
                                            </span>
                                            <span className="block truncate text-[11px] text-zinc-500">
                                              {cmd.hint}
                                            </span>
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Code Mode (HTML + Plain text + Stylesheet) */
                  <div
                    className="mx-auto mt-5 max-w-3xl space-y-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {visualOutOfSync && (
                      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                        {phrase(
                          "This language no longer matches the visual editor. Edit it in code view so those changes are kept.",
                        )}
                      </p>
                    )}
                    <div className="grid gap-4 lg:grid-cols-2">
                      <Field label={phrase("HTML body")}>
                        <textarea
                          disabled={shared}
                          className={textareaClass + " min-h-72 font-mono text-xs"}
                          value={currentContent.html}
                          onChange={(e) => updateContentField("html", e.target.value)}
                        />
                      </Field>
                      <Field
                        label={phrase("Plain-text body")}
                        hint={phrase("Insert variables as {{.name}}.")}
                      >
                        <textarea
                          disabled={shared}
                          className={textareaClass + " min-h-72 font-mono text-xs"}
                          value={currentContent.text}
                          onChange={(e) => updateContentField("text", e.target.value)}
                        />
                      </Field>
                    </div>
                    <Field label={phrase("Stylesheet")}>
                      <select
                        disabled={shared}
                        className={selectClass + " max-w-xs"}
                        value={style}
                        onChange={(e) => {
                          setStyle(e.target.value);
                          markDirty();
                        }}
                      >
                        <option value="">{phrase("None")}</option>
                        {(styles.data?.items ?? []).map((x) => (
                          <option key={s(x.id)} value={s(x.name)}>
                            {s(x.name)}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                )}
              </div>

              {/* Right Floating Inspector Panel */}
              <div className="hidden p-3 lg:block">
                {inspectorOpen ? (
                  <TemplateInspector
                    tab={inspectorTab}
                    onTabChange={setInspectorTab}
                    page={currentDoc.page}
                    onPageChange={updatePage}
                    selectedBlock={selectedBlock}
                    onClearSelection={() => setSelectedBlockId(null)}
                    onBlockChange={updateBlock}
                    schema={schema}
                    undeclared={undeclared}
                    onSchemaChange={(next) => {
                      setSchema(next);
                      markDirty();
                    }}
                    onInsertVariable={insertVariable}
                    disabled={shared}
                    onClose={() => setInspectorOpen(false)}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setInspectorOpen(true)}
                    aria-label={phrase("Show inspector")}
                    className="grid size-9 place-items-center rounded-xl border border-zinc-200 bg-white text-zinc-600 shadow-xs transition hover:bg-zinc-50 hover:text-zinc-900"
                  >
                    <PanelRightOpen size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Preset Picker Dialog */}
          <Dialog open={presetsOpen} onOpenChange={setPresetsOpen}>
            <DialogContent className="max-w-2xl">
              <DialogTitle>{phrase("Pick a template")}</DialogTitle>
              <DialogDescription>
                {phrase("Start from a clean layout and customize any block or style.")}
              </DialogDescription>
              <div className="grid gap-3 sm:grid-cols-2">
                {TEMPLATE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-4 text-left transition hover:border-foreground/30 hover:bg-muted/40"
                  >
                    <span className="font-semibold text-foreground">{preset.name}</span>
                    <span className="text-xs text-muted-foreground">{preset.description}</span>
                    <span className="mt-1 font-mono text-[11px] text-muted-foreground">
                      {preset.variables.map((v) => `{{.${v.name}}}`).join(" · ")}
                    </span>
                  </button>
                ))}
              </div>
            </DialogContent>
          </Dialog>

          {/* Preview & Test Send Dialog */}
          <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
            <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
              <DialogTitle>{phrase("Preview")}</DialogTitle>
              <DialogDescription>
                {dirty
                  ? phrase("Unsaved changes. Preview shows the saved version.")
                  : phrase("Preview rendered HTML and send a test email.")}
              </DialogDescription>
              <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {phrase("Variables")}
                    </p>
                    {schema.length === 0 ? (
                      <p className="text-xs text-muted-foreground">{phrase("No variables yet.")}</p>
                    ) : (
                      schema.map((v) => (
                        <Field key={v.name} label={`${v.name}${v.required ? " *" : ""}`}>
                          <input
                            className={inputClass}
                            value={sample[v.name] ?? ""}
                            onChange={(e) => setSample({ ...sample, [v.name]: e.target.value })}
                          />
                        </Field>
                      ))
                    )}
                    {missingSample.length > 0 && (
                      <p className="text-xs text-warning">
                        {phrase("Missing sample values:")} {missingSample.join(", ")}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 border-t pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {phrase("Send a test")}
                    </p>
                    <SendingMode value={env} onChange={setEnv} />
                    <Field label={phrase("To")}>
                      <input
                        className={inputClass}
                        type="email"
                        value={testTo}
                        onChange={(e) => setTestTo(e.target.value)}
                      />
                    </Field>
                    <Button
                      className="w-full"
                      disabled={!emailOk(testTo) || !verified.length || missingSample.length > 0}
                      onClick={async () => {
                        const v =
                          env === "live"
                            ? t.versions.find((x) => x.published_at)?.version
                            : versionForPreview;
                        if (!v) return;
                        const vars: Record<string, unknown> = {};
                        for (const x of schema)
                          if (sample[x.name]) vars[x.name] = variableValue(x.type, sample[x.name]);
                        const r = await run(
                          () =>
                            testApi.send<{ id: string }>(
                              `/templates/${id}/versions/${v}/test-send`,
                              "POST",
                              {
                                from: s(
                                  verified.find((x) => x.is_default)?.email ?? verified[0].email,
                                ),
                                to: testTo,
                                locale,
                                variables: vars,
                              },
                            ),
                          env === "sandbox"
                            ? phrase("Test captured in the Sandbox.")
                            : phrase("Test queued."),
                        );
                        if (r) client.invalidateQueries({ queryKey: key("messages") });
                      }}
                    >
                      {phrase("Send test")}
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  {previewError ? (
                    <p className="text-sm text-destructive">{previewError}</p>
                  ) : preview ? (
                    <>
                      <p className="text-sm font-semibold">{preview.subject}</p>
                      {preview.html ? (
                        <iframe
                          title={phrase("HTML preview")}
                          sandbox=""
                          srcDoc={preview.html}
                          className="h-80 w-full rounded-lg border bg-white"
                        />
                      ) : null}
                      <pre className="whitespace-pre-wrap rounded-lg bg-muted/40 p-3 font-sans text-xs">
                        {preview.text}
                      </pre>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {phrase("Save a draft to preview it.")}
                    </p>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* Version History Dialog */}
          <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
            <DialogContent className="max-w-lg">
              <DialogTitle>{phrase("Version history")}</DialogTitle>
              <DialogDescription>
                {phrase("Published versions never change; drafts can be updated until published.")}
              </DialogDescription>
              <ul className="divide-y text-sm">
                {t.versions.map((v) => (
                  <li key={v.version} className="flex flex-wrap items-center gap-2 py-2.5">
                    <span className="font-medium">v{v.version}</span>
                    <StateBadge
                      state={v.published_at ? "verified" : "draft"}
                      label={v.published_at ? phrase("published") : phrase("draft")}
                    />
                    <span className="text-muted-foreground">
                      <Time value={v.published_at ?? v.created_at} />
                    </span>
                    <Link
                      className="ml-auto text-primary hover:underline"
                      to={to(`messages?template=${encodeURIComponent(t.slug)}`)}
                    >
                      {phrase("messages")}
                    </Link>
                  </li>
                ))}
              </ul>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </DataState>
  );
}
