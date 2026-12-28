import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronLeft,
  PanelRightClose,
  Plus,
  Square,
  Trash2,
  Variable,
} from "lucide-react";
import { usePhrase } from "@/features/i18n/i18n";
import { cn } from "@/lib/utils";
import type { VarType } from "../../variables";
import type { Align, EmailBlock, PageStyle } from "./template-blocks";

export type VarSpec = {
  name: string;
  type: VarType;
  required?: boolean;
  max_len?: number;
  min?: number;
  max?: number;
  multiline?: boolean;
};

type Props = {
  tab: "style" | "variables";
  onTabChange: (tab: "style" | "variables") => void;
  page: PageStyle;
  onPageChange: (patch: Partial<PageStyle>) => void;
  selectedBlock: EmailBlock | null;
  onClearSelection: () => void;
  onBlockChange: (id: string, patch: Partial<EmailBlock>) => void;
  schema: VarSpec[];
  undeclared: string[];
  onSchemaChange: (next: VarSpec[]) => void;
  onInsertVariable?: (name: string) => void;
  disabled?: boolean;
  onClose: () => void;
};

const fieldBox =
  "flex h-8 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-xs text-zinc-100 focus-within:border-white/25";

function ColorRow({
  label,
  value,
  fallback = "#ffffff",
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  fallback?: string;
  disabled?: boolean;
  onChange: (val: string) => void;
}) {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
  return (
    <div className="grid grid-cols-[5.75rem_minmax(0,1fr)] items-center gap-2">
      <span className="truncate text-xs text-zinc-400">{label}</span>
      <div className={fieldBox}>
        <label className="relative flex size-4 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded border border-white/20">
          <span className="size-full" style={{ backgroundColor: value || fallback }} />
          <input
            type="color"
            disabled={disabled}
            value={safeHex}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
            aria-label={label}
          />
        </label>
        <input
          type="text"
          disabled={disabled}
          value={value}
          placeholder={fallback}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent font-mono text-xs text-zinc-100 outline-none placeholder:text-zinc-500"
        />
      </div>
    </div>
  );
}

function NumberRow({
  label,
  value,
  unit = "px",
  min = 0,
  max = 900,
  placeholder,
  disabled,
  onChange,
}: {
  label: string;
  value: number | string;
  unit?: string;
  min?: number;
  max?: number;
  placeholder?: string;
  disabled?: boolean;
  onChange: (val: string) => void;
}) {
  return (
    <div className="grid grid-cols-[5.75rem_minmax(0,1fr)] items-center gap-2">
      <span className="truncate text-xs text-zinc-400">{label}</span>
      <div className={fieldBox}>
        <input
          type={typeof value === "number" ? "number" : "text"}
          disabled={disabled}
          min={min}
          max={max}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent text-xs text-zinc-100 outline-none placeholder:text-zinc-500"
        />
        {unit && <span className="shrink-0 text-[11px] text-zinc-500">{unit}</span>}
      </div>
    </div>
  );
}

function TextRow({
  label,
  value,
  placeholder,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  disabled?: boolean;
  onChange: (val: string) => void;
}) {
  return (
    <div className="grid grid-cols-[5.75rem_minmax(0,1fr)] items-center gap-2">
      <span className="truncate text-xs text-zinc-400">{label}</span>
      <div className={fieldBox}>
        <input
          type="text"
          disabled={disabled}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent text-xs text-zinc-100 outline-none placeholder:text-zinc-500"
        />
      </div>
    </div>
  );
}

function AlignSegmented({
  value,
  disabled,
  onChange,
}: {
  value: Align;
  disabled?: boolean;
  onChange: (a: Align) => void;
}) {
  const opts: { id: Align; icon: typeof AlignLeft; label: string }[] = [
    { id: "left", icon: AlignLeft, label: "Left" },
    { id: "center", icon: AlignCenter, label: "Center" },
    { id: "right", icon: AlignRight, label: "Right" },
  ];
  return (
    <div className="grid grid-cols-3 rounded-lg border border-white/10 bg-white/[0.03] p-0.5">
      {opts.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          type="button"
          disabled={disabled}
          aria-label={label}
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={cn(
            "flex h-7 items-center justify-center rounded-md transition",
            value === id
              ? "bg-white/15 text-white"
              : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200",
          )}
        >
          <Icon size={14} />
        </button>
      ))}
    </div>
  );
}

export function TemplateInspector({
  tab,
  onTabChange,
  page,
  onPageChange,
  selectedBlock,
  onClearSelection,
  onBlockChange,
  schema,
  undeclared,
  onSchemaChange,
  onInsertVariable,
  disabled,
  onClose,
}: Props) {
  const phrase = usePhrase();

  const updateNum = (raw: string, fallback: number) => {
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
  };

  return (
    <aside
      aria-label={phrase("Page style")}
      className="flex h-full w-72 shrink-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d0e11] text-zinc-100 shadow-xl"
    >
      {/* Inspector header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5">
        <div className="flex items-center gap-1 rounded-lg bg-white/[0.05] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onTabChange("style")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition",
              tab === "style" ? "bg-white/15 text-white" : "text-zinc-400 hover:text-zinc-200",
            )}
          >
            <Square size={12} />
            <span>{phrase("Page style")}</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange("variables")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition",
              tab === "variables" ? "bg-white/15 text-white" : "text-zinc-400 hover:text-zinc-200",
            )}
          >
            <Variable size={12} />
            <span>{phrase("Variables")}</span>
            {undeclared.length > 0 && (
              <span className="size-1.5 rounded-full bg-amber-400" aria-hidden />
            )}
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={phrase("Hide inspector")}
          className="rounded-md p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          <PanelRightClose size={15} />
        </button>
      </div>

      {/* Inspector body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-3.5">
        {tab === "style" && !selectedBlock && (
          <>
            <div className="space-y-2.5">
              <ColorRow
                label={phrase("Background")}
                value={page.pageBg}
                fallback="#ffffff"
                disabled={disabled}
                onChange={(v) => onPageChange({ pageBg: v })}
              />
              <NumberRow
                label={phrase("Padding")}
                value={page.pagePadding}
                min={0}
                max={96}
                disabled={disabled}
                onChange={(v) => onPageChange({ pagePadding: updateNum(v, 0) })}
              />
            </div>

            <div className="space-y-3 border-t border-white/10 pt-4">
              <p className="text-xs font-semibold text-zinc-200">{phrase("Body")}</p>
              <AlignSegmented
                value={page.bodyAlign}
                disabled={disabled}
                onChange={(bodyAlign) => onPageChange({ bodyAlign })}
              />
              <div className="space-y-2.5">
                <ColorRow
                  label={phrase("Text")}
                  value={page.textColor}
                  fallback="#111827"
                  disabled={disabled}
                  onChange={(v) => onPageChange({ textColor: v })}
                />
                <ColorRow
                  label={phrase("Background")}
                  value={page.bodyBg}
                  fallback="#ffffff"
                  disabled={disabled}
                  onChange={(v) => onPageChange({ bodyBg: v })}
                />
                <NumberRow
                  label={phrase("Width")}
                  value={page.bodyWidth}
                  min={320}
                  max={900}
                  disabled={disabled}
                  onChange={(v) => onPageChange({ bodyWidth: updateNum(v, 600) })}
                />
                <NumberRow
                  label={phrase("Height")}
                  value={page.bodyHeight}
                  unit={page.bodyHeight === "auto" ? "" : "px"}
                  placeholder="auto"
                  disabled={disabled}
                  onChange={(v) => onPageChange({ bodyHeight: v || "auto" })}
                />
                <NumberRow
                  label={phrase("Padding")}
                  value={page.bodyPadding}
                  min={0}
                  max={96}
                  disabled={disabled}
                  onChange={(v) => onPageChange({ bodyPadding: updateNum(v, 24) })}
                />
                <NumberRow
                  label={phrase("Margin")}
                  value={page.bodyMargin}
                  min={0}
                  max={96}
                  disabled={disabled}
                  onChange={(v) => onPageChange({ bodyMargin: updateNum(v, 0) })}
                />
                <NumberRow
                  label={phrase("Corner radius")}
                  value={page.borderRadius}
                  min={0}
                  max={40}
                  disabled={disabled}
                  onChange={(v) => onPageChange({ borderRadius: updateNum(v, 0) })}
                />
              </div>
            </div>
          </>
        )}

        {tab === "style" && selectedBlock && (
          <div className="space-y-3.5">
            <button
              type="button"
              onClick={onClearSelection}
              className="inline-flex items-center gap-1 text-xs text-zinc-400 transition hover:text-white"
            >
              <ChevronLeft size={13} />
              <span>{phrase("Page style")}</span>
            </button>

            <p className="text-xs font-semibold capitalize text-zinc-100">{selectedBlock.type}</p>

            {selectedBlock.type === "heading" && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 rounded-lg border border-white/10 bg-white/[0.03] p-0.5 text-xs">
                  {([1, 2, 3] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      disabled={disabled}
                      onClick={() => onBlockChange(selectedBlock.id, { level: lvl })}
                      className={cn(
                        "h-7 rounded-md font-medium transition",
                        selectedBlock.level === lvl
                          ? "bg-white/15 text-white"
                          : "text-zinc-400 hover:text-zinc-200",
                      )}
                    >
                      H{lvl}
                    </button>
                  ))}
                </div>
                <AlignSegmented
                  value={selectedBlock.align}
                  disabled={disabled}
                  onChange={(align) => onBlockChange(selectedBlock.id, { align })}
                />
                <ColorRow
                  label={phrase("Text")}
                  value={selectedBlock.color}
                  fallback={page.textColor}
                  disabled={disabled}
                  onChange={(color) => onBlockChange(selectedBlock.id, { color })}
                />
              </div>
            )}

            {selectedBlock.type === "text" && (
              <div className="space-y-2.5">
                <AlignSegmented
                  value={selectedBlock.align}
                  disabled={disabled}
                  onChange={(align) => onBlockChange(selectedBlock.id, { align })}
                />
                <NumberRow
                  label={phrase("Font size")}
                  value={selectedBlock.fontSize}
                  min={11}
                  max={28}
                  disabled={disabled}
                  onChange={(v) => onBlockChange(selectedBlock.id, { fontSize: updateNum(v, 15) })}
                />
                <ColorRow
                  label={phrase("Text")}
                  value={selectedBlock.color}
                  fallback={page.textColor}
                  disabled={disabled}
                  onChange={(color) => onBlockChange(selectedBlock.id, { color })}
                />
              </div>
            )}

            {selectedBlock.type === "button" && (
              <div className="space-y-2.5">
                <TextRow
                  label={phrase("Label")}
                  value={selectedBlock.label}
                  disabled={disabled}
                  onChange={(label) => onBlockChange(selectedBlock.id, { label })}
                />
                <TextRow
                  label="URL"
                  value={selectedBlock.url}
                  placeholder="https://… or {{.url}}"
                  disabled={disabled}
                  onChange={(url) => onBlockChange(selectedBlock.id, { url })}
                />
                <AlignSegmented
                  value={selectedBlock.align}
                  disabled={disabled}
                  onChange={(align) => onBlockChange(selectedBlock.id, { align })}
                />
                <ColorRow
                  label={phrase("Background")}
                  value={selectedBlock.bgColor}
                  fallback="#111827"
                  disabled={disabled}
                  onChange={(bgColor) => onBlockChange(selectedBlock.id, { bgColor })}
                />
                <ColorRow
                  label={phrase("Text")}
                  value={selectedBlock.textColor}
                  fallback="#ffffff"
                  disabled={disabled}
                  onChange={(textColor) => onBlockChange(selectedBlock.id, { textColor })}
                />
                <NumberRow
                  label={phrase("Corner radius")}
                  value={selectedBlock.borderRadius}
                  min={0}
                  max={32}
                  disabled={disabled}
                  onChange={(v) =>
                    onBlockChange(selectedBlock.id, { borderRadius: updateNum(v, 8) })
                  }
                />
              </div>
            )}

            {selectedBlock.type === "image" && (
              <div className="space-y-2.5">
                <TextRow
                  label="URL"
                  value={selectedBlock.src}
                  placeholder="https://…"
                  disabled={disabled}
                  onChange={(src) => onBlockChange(selectedBlock.id, { src })}
                />
                <TextRow
                  label={phrase("Alt text")}
                  value={selectedBlock.alt}
                  disabled={disabled}
                  onChange={(alt) => onBlockChange(selectedBlock.id, { alt })}
                />
                <AlignSegmented
                  value={selectedBlock.align}
                  disabled={disabled}
                  onChange={(align) => onBlockChange(selectedBlock.id, { align })}
                />
                <NumberRow
                  label={phrase("Width")}
                  value={selectedBlock.width}
                  min={40}
                  max={800}
                  disabled={disabled}
                  onChange={(v) => onBlockChange(selectedBlock.id, { width: updateNum(v, 480) })}
                />
                <NumberRow
                  label={phrase("Corner radius")}
                  value={selectedBlock.borderRadius}
                  min={0}
                  max={32}
                  disabled={disabled}
                  onChange={(v) =>
                    onBlockChange(selectedBlock.id, { borderRadius: updateNum(v, 8) })
                  }
                />
              </div>
            )}

            {selectedBlock.type === "divider" && (
              <div className="space-y-2.5">
                <ColorRow
                  label={phrase("Color")}
                  value={selectedBlock.color}
                  fallback="#e5e7eb"
                  disabled={disabled}
                  onChange={(color) => onBlockChange(selectedBlock.id, { color })}
                />
                <NumberRow
                  label={phrase("Margin")}
                  value={selectedBlock.marginY}
                  min={4}
                  max={64}
                  disabled={disabled}
                  onChange={(v) => onBlockChange(selectedBlock.id, { marginY: updateNum(v, 20) })}
                />
              </div>
            )}

            {selectedBlock.type === "spacer" && (
              <NumberRow
                label={phrase("Height")}
                value={selectedBlock.height}
                min={4}
                max={120}
                disabled={disabled}
                onChange={(v) => onBlockChange(selectedBlock.id, { height: updateNum(v, 24) })}
              />
            )}

            {selectedBlock.type === "callout" && (
              <div className="space-y-2.5">
                <TextRow
                  label={phrase("Title")}
                  value={selectedBlock.title}
                  disabled={disabled}
                  onChange={(title) => onBlockChange(selectedBlock.id, { title })}
                />
                <ColorRow
                  label={phrase("Background")}
                  value={selectedBlock.bgColor}
                  fallback="#f3f4f6"
                  disabled={disabled}
                  onChange={(bgColor) => onBlockChange(selectedBlock.id, { bgColor })}
                />
                <ColorRow
                  label={phrase("Border")}
                  value={selectedBlock.borderColor}
                  fallback="#d1d5db"
                  disabled={disabled}
                  onChange={(borderColor) => onBlockChange(selectedBlock.id, { borderColor })}
                />
                <ColorRow
                  label={phrase("Text")}
                  value={selectedBlock.textColor}
                  fallback="#1f2937"
                  disabled={disabled}
                  onChange={(textColor) => onBlockChange(selectedBlock.id, { textColor })}
                />
              </div>
            )}

            {selectedBlock.type === "code" && (
              <div className="space-y-2.5">
                <TextRow
                  label={phrase("Label")}
                  value={selectedBlock.label}
                  disabled={disabled}
                  onChange={(label) => onBlockChange(selectedBlock.id, { label })}
                />
                <TextRow
                  label={phrase("Value")}
                  value={selectedBlock.value}
                  placeholder="{{.code}}"
                  disabled={disabled}
                  onChange={(value) => onBlockChange(selectedBlock.id, { value })}
                />
                <AlignSegmented
                  value={selectedBlock.align}
                  disabled={disabled}
                  onChange={(align) => onBlockChange(selectedBlock.id, { align })}
                />
              </div>
            )}
          </div>
        )}

        {tab === "variables" && (
          <div className="space-y-3">
            <p className="text-[11px] leading-relaxed text-zinc-400">
              {phrase("Insert variables as {{.name}}.")}
            </p>
            {undeclared.length > 0 && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                <p className="font-medium">{phrase("Used but not declared:")}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {undeclared.map((name) => (
                    <button
                      key={name}
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        onSchemaChange([
                          ...schema,
                          { name, type: "string", required: true, max_len: 200 },
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[11px] hover:bg-amber-500/30"
                    >
                      <Plus size={10} /> {name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <ul className="space-y-2">
              {schema.map((v, i) => (
                <li
                  key={i}
                  className="space-y-2 rounded-lg border border-white/10 bg-white/[0.03] p-2.5"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      aria-label={phrase("Variable name")}
                      disabled={disabled}
                      value={v.name}
                      placeholder="name"
                      onChange={(e) => {
                        const next = [...schema];
                        next[i] = { ...v, name: e.target.value.replace(/[^A-Za-z0-9_]/g, "") };
                        onSchemaChange(next);
                      }}
                      className="h-7 min-w-0 flex-1 rounded border border-white/10 bg-white/[0.04] px-2 font-mono text-xs text-zinc-100 outline-none focus:border-white/25"
                    />
                    <button
                      type="button"
                      disabled={disabled}
                      aria-label={`${phrase("Remove")} ${v.name}`}
                      onClick={() => onSchemaChange(schema.filter((_, j) => j !== i))}
                      className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-red-400"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <select
                      aria-label={phrase("Type")}
                      disabled={disabled}
                      value={v.type}
                      onChange={(e) => {
                        const next = [...schema];
                        const type = e.target.value as VarSpec["type"];
                        next[i] =
                          type === "int"
                            ? { name: v.name, type, required: v.required, min: 0, max: 1000000 }
                            : type === "fields"
                              ? {
                                  name: v.name,
                                  type,
                                  required: v.required,
                                  max: 30,
                                  max_len: 500,
                                }
                              : {
                                  name: v.name,
                                  type,
                                  required: v.required,
                                  max_len: type === "url" ? 2048 : 200,
                                };
                        onSchemaChange(next);
                      }}
                      className="h-7 rounded border border-white/10 bg-[#18191e] px-2 text-xs text-zinc-200 outline-none"
                    >
                      <option value="string">text</option>
                      <option value="int">number</option>
                      <option value="url">link</option>
                      <option value="fields">details</option>
                    </select>
                    <label className="flex items-center gap-1.5 text-[11px] text-zinc-300">
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={!!v.required}
                        onChange={(e) => {
                          const next = [...schema];
                          next[i] = { ...v, required: e.target.checked };
                          onSchemaChange(next);
                        }}
                      />
                      {phrase("required")}
                    </label>
                    {onInsertVariable && v.name && !disabled && (
                      <button
                        type="button"
                        onClick={() => onInsertVariable(v.name)}
                        className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-200 hover:bg-white/20"
                      >
                        +{"{{"}.{v.name}
                        {"}}"}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {!disabled && (
              <button
                type="button"
                onClick={() =>
                  onSchemaChange([
                    ...schema,
                    { name: undeclared[0] ?? "", type: "string", required: true, max_len: 200 },
                  ])
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/15 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/30 hover:bg-white/[0.04] hover:text-white"
              >
                <Plus size={13} /> {phrase("Add variable")}
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
