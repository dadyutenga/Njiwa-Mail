import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, Search, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { usePhrase } from "@/features/i18n/i18n";
import { useWorkspace, useWsKey } from "../context";
import {
  ConfirmButton,
  DataState,
  Empty,
  errorMessage,
  Field,
  inputClass,
  PageHeader,
  run,
  s,
  StateBadge,
  textareaClass,
  useParam,
  type Page,
  type Row,
} from "../ui";
import { cn } from "@/lib/utils";
import { compileVisualDoc, createBlock, createEmptyDoc } from "./templates/template-blocks";
import { TemplateStudio } from "./templates/TemplateStudio";

export function Templates() {
  const phrase = usePhrase();
  const { api } = useWorkspace();
  const key = useWsKey();
  const [id, setId] = useParam("id");
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [styles, setStyles] = useState(false);
  const [query, setQuery] = useState("");
  const list = useQuery({
    queryKey: key("templates"),
    queryFn: () => api.get<Page>("/templates?limit=100"),
  });

  if (id) {
    return (
      <>
        <TemplateStudio
          key={id}
          id={id}
          onBack={() => setId("")}
          onOpenStyles={() => setStyles(true)}
        />
        <StylesDialog open={styles} onOpenChange={setStyles} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={phrase("Templates")}
        description={phrase(
          "Reusable messages with variables, in English, Kiswahili or any other language. Published versions never change; usable from Compose, Bulk send and the API by slug.",
        )}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setStyles(true)}>
              {phrase("Stylesheets")}
            </Button>
            <Button variant="outline" onClick={() => setImporting(true)}>
              <Upload size={16} /> {phrase("Import")}
            </Button>
            <Button onClick={() => setCreating(true)}>
              <Plus size={16} /> {phrase("New template")}
            </Button>
          </div>
        }
      />

      <DataState
        q={list}
        isEmpty={(d) => d.items.length === 0}
        empty={
          <Empty
            title={phrase("No templates")}
            action={<Button onClick={() => setCreating(true)}>{phrase("New template")}</Button>}
          />
        }
      >
        {(d) => {
          const filtered = d.items.filter((t) =>
            s(t.slug).toLowerCase().includes(query.trim().toLowerCase()),
          );
          return (
            <div className="space-y-4">
              <div className="relative max-w-sm">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  className={cn(inputClass, "pl-9")}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={phrase("Search templates…")}
                  aria-label={phrase("Search templates…")}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((t) => (
                  <button
                    key={s(t.id)}
                    type="button"
                    onClick={() => setId(s(t.id))}
                    className={cn(
                      "flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 text-left transition hover:border-foreground/25 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      !!t.archived && "opacity-60",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-foreground/80">
                        <FileText size={15} />
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {t.published_version ? (
                          <StateBadge state="verified" label={`v${s(t.published_version)}`} />
                        ) : (
                          <StateBadge state="draft" label={phrase("draft")} />
                        )}
                        {!!t.shared && <StateBadge state="queued" label={phrase("shared")} />}
                        {!!t.archived && (
                          <StateBadge state="cancelled" label={phrase("archived")} />
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="truncate font-semibold text-foreground">{s(t.slug)}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {t.draft_version
                          ? `${phrase("draft")} v${s(t.draft_version)}`
                          : t.published_version
                            ? phrase("published")
                            : phrase("draft only")}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        }}
      </DataState>

      <NewTemplateDialog open={creating} onOpenChange={setCreating} onCreated={setId} />
      <ImportDialog open={importing} onOpenChange={setImporting} onCreated={setId} />
      <StylesDialog open={styles} onOpenChange={setStyles} />
    </>
  );
}

function NewTemplateDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: (id: string) => void;
}) {
  const phrase = usePhrase();
  const { api } = useWorkspace();
  const key = useWsKey();
  const client = useQueryClient();
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const valid = /^[a-z0-9][a-z0-9-]{0,62}$/.test(slug);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>{phrase("New template")}</DialogTitle>
        <DialogDescription>
          {phrase("The slug is how applications choose this template.")}
        </DialogDescription>
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!valid) return setError(phrase("Lowercase letters, digits and dashes."));
            try {
              const r = await api.send<{ id: string }>("/templates", "POST", { slug, description });
              const starter = createEmptyDoc();
              starter.blocks = [createBlock("text")];
              const initial = compileVisualDoc(starter);
              await api.send(`/templates/${r.id}/draft`, "PUT", {
                variable_schema: [],
                content: {
                  en: {
                    subject: "Untitled",
                    text: initial.text,
                    html: initial.html,
                  },
                },
              });
              client.invalidateQueries({ queryKey: key("templates") });
              onCreated(r.id);
              onOpenChange(false);
              setSlug("");
              setDescription("");
            } catch (err) {
              setError(errorMessage(err));
            }
          }}
        >
          <Field label={phrase("Slug")} error={error}>
            <input
              autoFocus
              className={inputClass}
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="welcome"
            />
          </Field>
          <Field label={phrase("Description")}>
            <input
              className={inputClass}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Button type="submit" disabled={!valid}>
            {phrase("Create")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ImportDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: (id: string) => void;
}) {
  const phrase = usePhrase();
  const { api } = useWorkspace();
  const key = useWsKey();
  const client = useQueryClient();
  const [kind, setKind] = useState<"bundle" | "html">("html");
  const [slug, setSlug] = useState("");
  const [subject, setSubject] = useState("");
  const [locale, setLocale] = useState("en");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => {
    if (open) {
      setError("");
      setNote("");
    }
  }, [open]);
  const readFile = async (f?: File) => {
    if (!f) return;
    setText(await f.text());
    if (!slug)
      setSlug(
        f.name
          .replace(/\.[^.]*$/, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      );
  };
  const go = async () => {
    setError("");
    setNote("");
    try {
      let res: { id: string; variables?: string[]; warnings?: string[] };
      if (kind === "html") {
        res = await api.send(`/templates/import-html`, "POST", {
          slug,
          subject,
          locale,
          html: text,
        });
      } else {
        res = await api.send(`/templates/import`, "POST", {
          bundle: JSON.parse(text),
          slug: slug || undefined,
        });
      }
      client.invalidateQueries({ queryKey: key("templates") });
      client.invalidateQueries({ queryKey: key("template-styles") });
      onCreated(res.id);
      if (res.warnings?.length) setNote(res.warnings.join(" "));
      else onOpenChange(false);
    } catch (e) {
      setError(e instanceof SyntaxError ? phrase("That is not valid JSON.") : errorMessage(e));
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogTitle>{phrase("Import a template")}</DialogTitle>
        <DialogDescription>
          {phrase(
            "The import becomes a draft. Nothing is published until you have looked at it and published it.",
          )}
        </DialogDescription>
        <div className="grid gap-3">
          <div className="flex gap-2" role="tablist">
            {(["html", "bundle"] as const).map((k) => (
              <Button
                key={k}
                size="sm"
                variant={kind === k ? "default" : "outline"}
                role="tab"
                aria-selected={kind === k}
                onClick={() => setKind(k)}
              >
                {phrase(k === "html" ? "HTML file" : "Template bundle (JSON)")}
              </Button>
            ))}
          </div>
          <Field
            label={phrase("Slug")}
            hint={
              kind === "bundle"
                ? phrase("Leave empty to keep the bundle's own slug.")
                : phrase("Lowercase letters, digits and dashes.")
            }
          >
            <input className={inputClass} value={slug} onChange={(e) => setSlug(e.target.value)} />
          </Field>
          {kind === "html" && (
            <div className="grid gap-3 sm:grid-cols-3">
              <Field
                label={phrase("Subject")}
                hint={phrase("Empty uses the page title.")}
                className="sm:col-span-2"
              >
                <input
                  className={inputClass}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </Field>
              <Field label={phrase("Language")}>
                <input
                  className={inputClass}
                  value={locale}
                  onChange={(e) => setLocale(e.target.value)}
                />
              </Field>
            </div>
          )}
          <Field
            label={phrase(kind === "html" ? "HTML" : "Bundle")}
            hint={
              kind === "html"
                ? phrase(
                    "Write variables as {{name}}. Scripts, forms and event handlers are removed; the plain-text version is made from the HTML.",
                  )
                : undefined
            }
          >
            <textarea
              className={textareaClass + " font-mono"}
              rows={10}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </Field>
          <input
            type="file"
            aria-label={phrase("Choose a file")}
            accept={kind === "html" ? ".html,.htm,text/html" : ".json,application/json"}
            onChange={(e) => readFile(e.target.files?.[0])}
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {note && (
            <p role="status" className="text-sm">
              {note}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {phrase(note ? "Close" : "Cancel")}
            </Button>
            <Button onClick={go} disabled={!text.trim() || (kind === "html" && !slug.trim())}>
              {phrase("Import")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StylesDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const phrase = usePhrase();
  const { api } = useWorkspace();
  const key = useWsKey();
  const client = useQueryClient();
  const [edit, setEdit] = useState<{ id?: string; name: string; css: string } | null>(null);
  const [error, setError] = useState("");
  const q = useQuery({
    queryKey: key("template-styles"),
    queryFn: () => api.get<{ items: Row[] }>("/template-styles"),
    enabled: open,
  });
  const refresh = () => client.invalidateQueries({ queryKey: key("template-styles") });
  const save = async () => {
    if (!edit) return;
    setError("");
    try {
      if (edit.id) await api.send(`/template-styles/${edit.id}`, "PUT", edit);
      else await api.send("/template-styles", "POST", edit);
      setEdit(null);
      refresh();
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogTitle>{phrase("Stylesheets")}</DialogTitle>
        <DialogDescription>
          {phrase(
            "Shared CSS you can add to any template. A saved version keeps its own copy: changing a stylesheet affects only the next draft that uses it.",
          )}
        </DialogDescription>
        <DataState
          q={q}
          isEmpty={(d) => d.items.length === 0}
          empty={<p className="text-sm text-muted-foreground">{phrase("No stylesheets")}</p>}
        >
          {(d) => (
            <ul className="divide-y rounded-lg border">
              {d.items.map((x) => (
                <li key={s(x.id)} className="flex items-center justify-between gap-2 p-2 text-sm">
                  <b>{s(x.name)}</b>
                  <span className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEdit({ id: s(x.id), name: s(x.name), css: s(x.css) })}
                    >
                      {phrase("Edit")}
                    </Button>
                    <ConfirmButton
                      title={phrase("Delete this stylesheet?")}
                      description={phrase("Saved versions keep the CSS they already have.")}
                      confirm="Delete"
                      onConfirm={async () => {
                        await run(() => api.send(`/template-styles/${s(x.id)}`, "DELETE"), "");
                        refresh();
                      }}
                    >
                      <Trash2 size={14} />
                    </ConfirmButton>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </DataState>
        {edit ? (
          <div className="grid gap-3">
            <Field label={phrase("Name")} hint={phrase("Lowercase letters, digits and dashes.")}>
              <input
                className={inputClass}
                value={edit.name}
                disabled={!!edit.id}
                onChange={(e) => setEdit({ ...edit, name: e.target.value })}
              />
            </Field>
            <Field
              label="CSS"
              hint={phrase("Plain CSS only: no @import, scripts or template variables.")}
            >
              <textarea
                className={textareaClass + " font-mono"}
                rows={8}
                value={edit.css}
                onChange={(e) => setEdit({ ...edit, css: e.target.value })}
              />
            </Field>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEdit(null)}>
                {phrase("Cancel")}
              </Button>
              <Button onClick={save} disabled={!edit.name.trim() || !edit.css.trim()}>
                {phrase("Save")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end">
            <Button onClick={() => setEdit({ name: "", css: "" })}>
              <Plus size={16} /> {phrase("New stylesheet")}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
