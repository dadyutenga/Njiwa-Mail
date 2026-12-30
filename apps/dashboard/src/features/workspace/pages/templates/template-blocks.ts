import type { VarType } from "../../variables";

export type Align = "left" | "center" | "right";

export type PageStyle = {
  pageBg: string;
  pagePadding: number;
  bodyAlign: Align;
  textColor: string;
  bodyBg: string;
  bodyWidth: number;
  bodyHeight: string; // "auto" or numeric px string
  bodyPadding: number;
  bodyMargin: number;
  borderRadius: number;
};

export type HeadingBlock = {
  id: string;
  type: "heading";
  level: 1 | 2 | 3;
  text: string;
  align: Align;
  color: string;
};

export type TextBlock = {
  id: string;
  type: "text";
  text: string;
  align: Align;
  color: string;
  fontSize: number;
};

export type ButtonBlock = {
  id: string;
  type: "button";
  label: string;
  url: string;
  align: Align;
  bgColor: string;
  textColor: string;
  borderRadius: number;
};

export type ImageBlock = {
  id: string;
  type: "image";
  src: string;
  alt: string;
  width: number;
  align: Align;
  borderRadius: number;
};

export type DividerBlock = {
  id: string;
  type: "divider";
  color: string;
  marginY: number;
};

export type SpacerBlock = {
  id: string;
  type: "spacer";
  height: number;
};

export type CalloutBlock = {
  id: string;
  type: "callout";
  title: string;
  text: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
};

export type CodeBlock = {
  id: string;
  type: "code";
  label: string;
  value: string;
  align: Align;
};

export type EmailBlock =
  | HeadingBlock
  | TextBlock
  | ButtonBlock
  | ImageBlock
  | DividerBlock
  | SpacerBlock
  | CalloutBlock
  | CodeBlock;

export type EmailBlockType = EmailBlock["type"];

export type VisualDoc = {
  version: 1;
  previewText?: string;
  replyTo?: string;
  page: PageStyle;
  blocks: EmailBlock[];
};

export const DEFAULT_PAGE_STYLE: PageStyle = {
  pageBg: "#ffffff",
  pagePadding: 24,
  bodyAlign: "center",
  textColor: "#111827",
  bodyBg: "#ffffff",
  bodyWidth: 600,
  bodyHeight: "auto",
  bodyPadding: 24,
  bodyMargin: 0,
  borderRadius: 0,
};

let uidCounter = 1;
export function newBlockId(): string {
  uidCounter += 1;
  return `blk_${Date.now().toString(36)}_${uidCounter.toString(36)}`;
}

export function createBlock(type: EmailBlockType): EmailBlock {
  const id = newBlockId();
  switch (type) {
    case "heading":
      return { id, type: "heading", level: 1, text: "Heading", align: "left", color: "" };
    case "text":
      return {
        id,
        type: "text",
        text: "Write your message here…",
        align: "left",
        color: "",
        fontSize: 15,
      };
    case "button":
      return {
        id,
        type: "button",
        label: "Get started",
        url: "{{.action_url}}",
        align: "left",
        bgColor: "#111827",
        textColor: "#ffffff",
        borderRadius: 8,
      };
    case "image":
      return {
        id,
        type: "image",
        src: "",
        alt: "Image",
        width: 480,
        align: "center",
        borderRadius: 8,
      };
    case "divider":
      return { id, type: "divider", color: "#e5e7eb", marginY: 20 };
    case "spacer":
      return { id, type: "spacer", height: 24 };
    case "callout":
      return {
        id,
        type: "callout",
        title: "Note",
        text: "Add important details or next steps here.",
        bgColor: "#f3f4f6",
        borderColor: "#d1d5db",
        textColor: "#1f2937",
      };
    case "code":
      return {
        id,
        type: "code",
        label: "Verification code",
        value: "{{.code}}",
        align: "center",
      };
  }
}

export function createEmptyDoc(): VisualDoc {
  return {
    version: 1,
    previewText: "",
    replyTo: "",
    page: { ...DEFAULT_PAGE_STYLE },
    blocks: [],
  };
}

// ---------------------------------------------------------------- starter presets

export type PresetVar = {
  name: string;
  type: VarType;
  required?: boolean;
  max_len?: number;
  min?: number;
  max?: number;
};

export type TemplatePreset = {
  id: string;
  name: string;
  description: string;
  subject: string;
  variables: PresetVar[];
  doc: () => VisualDoc;
};

export const TEMPLATE_PRESETS: TemplatePreset[] = [
  {
    id: "welcome",
    name: "Welcome email",
    description: "Clean onboarding message with a primary call-to-action button.",
    subject: "Welcome to {{.app_name}}, {{.name}}",
    variables: [
      { name: "name", type: "string", required: true, max_len: 100 },
      { name: "app_name", type: "string", required: true, max_len: 100 },
      { name: "action_url", type: "url", required: true, max_len: 2048 },
    ],
    doc: () => ({
      version: 1,
      previewText: "Your account is ready — get started in seconds.",
      page: { ...DEFAULT_PAGE_STYLE, pageBg: "#f9fafb", bodyPadding: 32, borderRadius: 12 },
      blocks: [
        {
          id: newBlockId(),
          type: "heading",
          level: 1,
          text: "Welcome, {{.name}}",
          align: "left",
          color: "",
        },
        {
          id: newBlockId(),
          type: "text",
          text: "Thanks for joining {{.app_name}}. Your workspace is ready and you can start right away.",
          align: "left",
          color: "",
          fontSize: 15,
        },
        {
          id: newBlockId(),
          type: "button",
          label: "Open your dashboard",
          url: "{{.action_url}}",
          align: "left",
          bgColor: "#111827",
          textColor: "#ffffff",
          borderRadius: 8,
        },
        { id: newBlockId(), type: "divider", color: "#e5e7eb", marginY: 24 },
        {
          id: newBlockId(),
          type: "text",
          text: "Need help? Just reply to this email and our team will assist you.",
          align: "left",
          color: "#6b7280",
          fontSize: 13,
        },
      ],
    }),
  },
  {
    id: "otp",
    name: "Verification code (OTP)",
    description: "One-time sign-in or verification code with expiry notice.",
    subject: "Your verification code: {{.code}}",
    variables: [
      { name: "code", type: "string", required: true, max_len: 32 },
      { name: "expires_in_minutes", type: "int", required: true, min: 1, max: 60 },
    ],
    doc: () => ({
      version: 1,
      previewText: "Use this code to verify your sign-in.",
      page: { ...DEFAULT_PAGE_STYLE, pageBg: "#f9fafb", bodyPadding: 32, borderRadius: 12 },
      blocks: [
        {
          id: newBlockId(),
          type: "heading",
          level: 2,
          text: "Confirm your sign-in",
          align: "center",
          color: "",
        },
        {
          id: newBlockId(),
          type: "text",
          text: "Enter the verification code below to continue. It expires in {{.expires_in_minutes}} minutes.",
          align: "center",
          color: "#4b5563",
          fontSize: 15,
        },
        {
          id: newBlockId(),
          type: "code",
          label: "Verification code",
          value: "{{.code}}",
          align: "center",
        },
        {
          id: newBlockId(),
          type: "text",
          text: "If you did not request this code, you can safely ignore this email.",
          align: "center",
          color: "#6b7280",
          fontSize: 13,
        },
      ],
    }),
  },
  {
    id: "password-reset",
    name: "Password reset",
    description: "Secure reset link with clear security note.",
    subject: "Reset your password",
    variables: [
      { name: "name", type: "string", required: false, max_len: 100 },
      { name: "reset_url", type: "url", required: true, max_len: 2048 },
    ],
    doc: () => ({
      version: 1,
      previewText: "Follow this link to choose a new password.",
      page: { ...DEFAULT_PAGE_STYLE, pageBg: "#f9fafb", bodyPadding: 32, borderRadius: 12 },
      blocks: [
        {
          id: newBlockId(),
          type: "heading",
          level: 2,
          text: "Reset your password",
          align: "left",
          color: "",
        },
        {
          id: newBlockId(),
          type: "text",
          text: "Hi {{.name}}, we received a request to reset the password for your account.",
          align: "left",
          color: "",
          fontSize: 15,
        },
        {
          id: newBlockId(),
          type: "button",
          label: "Choose a new password",
          url: "{{.reset_url}}",
          align: "left",
          bgColor: "#111827",
          textColor: "#ffffff",
          borderRadius: 8,
        },
        {
          id: newBlockId(),
          type: "callout",
          title: "Security notice",
          text: "If you did not request a password reset, no changes have been made to your account.",
          bgColor: "#f3f4f6",
          borderColor: "#d1d5db",
          textColor: "#374151",
        },
      ],
    }),
  },
  {
    id: "announcement",
    name: "Product update",
    description: "Minimal announcement layout for releases or notices.",
    subject: "{{.headline}}",
    variables: [
      { name: "headline", type: "string", required: true, max_len: 160 },
      { name: "summary", type: "string", required: true, max_len: 500 },
      { name: "cta_url", type: "url", required: true, max_len: 2048 },
    ],
    doc: () => ({
      version: 1,
      previewText: "{{.summary}}",
      page: { ...DEFAULT_PAGE_STYLE, pageBg: "#ffffff", bodyPadding: 28, borderRadius: 0 },
      blocks: [
        {
          id: newBlockId(),
          type: "heading",
          level: 1,
          text: "{{.headline}}",
          align: "left",
          color: "",
        },
        {
          id: newBlockId(),
          type: "text",
          text: "{{.summary}}",
          align: "left",
          color: "#374151",
          fontSize: 15,
        },
        { id: newBlockId(), type: "spacer", height: 8 },
        {
          id: newBlockId(),
          type: "button",
          label: "Read more",
          url: "{{.cta_url}}",
          align: "left",
          bgColor: "#2563eb",
          textColor: "#ffffff",
          borderRadius: 8,
        },
      ],
    }),
  },
];

// ---------------------------------------------------------------- compiler & parser

const DOC_MARKER_PREFIX = "<!--njiwa-doc:";
const DOC_MARKER_SUFFIX = "-->";

function escapeHtmlPreservingGoTmpl(input: string): string {
  // Escape HTML special chars while keeping {{...}} Go template actions intact.
  const parts = input.split(/(\{\{[^}]*\}\})/g);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part;
      return part
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    })
    .join("");
}

function nl2br(s: string): string {
  return escapeHtmlPreservingGoTmpl(s).replace(/\r?\n/g, "<br />");
}

function safeColor(color: string | undefined, fallback: string): string {
  const c = (color ?? "").trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(c)) return c;
  return fallback;
}

function encodeDocMeta(doc: VisualDoc): string {
  const json = JSON.stringify(doc);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return DOC_MARKER_PREFIX + btoa(bin) + DOC_MARKER_SUFFIX;
}

/** True when HTML still carries a studio document that no longer matches the stored bodies. */
export function localeVisualOutOfSync(html: string | undefined, text: string | undefined): boolean {
  const parsed = parseVisualDoc(html ?? "");
  if (!parsed) return false;
  const compiled = compileVisualDoc(parsed);
  return compiled.html !== (html ?? "") || compiled.text !== (text ?? "");
}

export function parseVisualDoc(html: string): VisualDoc | null {
  const start = html.indexOf(DOC_MARKER_PREFIX);
  if (start === -1) return null;
  const end = html.indexOf(DOC_MARKER_SUFFIX, start + DOC_MARKER_PREFIX.length);
  if (end === -1) return null;
  try {
    const b64 = html.slice(start + DOC_MARKER_PREFIX.length, end).trim();
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<VisualDoc>;
    if (parsed && parsed.version === 1 && Array.isArray(parsed.blocks)) {
      return {
        version: 1,
        previewText: parsed.previewText ?? "",
        replyTo: parsed.replyTo ?? "",
        page: { ...DEFAULT_PAGE_STYLE, ...(parsed.page ?? {}) },
        blocks: parsed.blocks,
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function compileVisualDoc(doc: VisualDoc): { html: string; text: string } {
  const p = doc.page;
  const pageBg = safeColor(p.pageBg, "#ffffff");
  const bodyBg = safeColor(p.bodyBg, "#ffffff");
  const textColor = safeColor(p.textColor, "#111827");
  const width = Math.max(320, Math.min(900, Number(p.bodyWidth) || 600));
  const bodyMarginCss =
    p.bodyAlign === "left"
      ? `${p.bodyMargin}px auto ${p.bodyMargin}px 0`
      : p.bodyAlign === "right"
        ? `${p.bodyMargin}px 0 ${p.bodyMargin}px auto`
        : `${p.bodyMargin}px auto`;
  const heightCss = p.bodyHeight && p.bodyHeight !== "auto" ? `min-height:${p.bodyHeight}px;` : "";

  const htmlBlocks: string[] = [];
  const textBlocks: string[] = [];

  for (const b of doc.blocks) {
    switch (b.type) {
      case "heading": {
        const tag = b.level === 1 ? "h1" : b.level === 2 ? "h2" : "h3";
        const size = b.level === 1 ? 26 : b.level === 2 ? 20 : 17;
        const color = safeColor(b.color, textColor);
        htmlBlocks.push(
          `<${tag} style="margin:0 0 12px;font-size:${size}px;line-height:1.3;font-weight:700;text-align:${b.align};color:${color};">${nl2br(b.text)}</${tag}>`,
        );
        if (b.text.trim()) textBlocks.push(b.text.trim());
        break;
      }
      case "text": {
        const color = safeColor(b.color, textColor);
        const size = Math.max(11, Math.min(28, Number(b.fontSize) || 15));
        htmlBlocks.push(
          `<p style="margin:0 0 14px;font-size:${size}px;line-height:1.6;text-align:${b.align};color:${color};">${nl2br(b.text)}</p>`,
        );
        if (b.text.trim()) textBlocks.push(b.text.trim());
        break;
      }
      case "button": {
        const bg = safeColor(b.bgColor, "#111827");
        const fg = safeColor(b.textColor, "#ffffff");
        const radius = Math.max(0, Math.min(32, Number(b.borderRadius) || 0));
        const href = escapeHtmlPreservingGoTmpl(b.url || "#");
        htmlBlocks.push(
          `<div style="margin:18px 0;text-align:${b.align};"><a href="${href}" style="display:inline-block;padding:11px 22px;background-color:${bg};color:${fg};text-decoration:none;font-size:14px;font-weight:600;border-radius:${radius}px;">${escapeHtmlPreservingGoTmpl(b.label || "Button")}</a></div>`,
        );
        textBlocks.push(`${b.label || "Link"}: ${b.url}`);
        break;
      }
      case "image": {
        if (!b.src.trim()) break;
        const w = Math.max(40, Math.min(width, Number(b.width) || 480));
        const radius = Math.max(0, Math.min(32, Number(b.borderRadius) || 0));
        htmlBlocks.push(
          `<div style="margin:16px 0;text-align:${b.align};"><img src="${escapeHtmlPreservingGoTmpl(b.src)}" alt="${escapeHtmlPreservingGoTmpl(b.alt)}" width="${w}" style="max-width:100%;height:auto;border-radius:${radius}px;display:inline-block;" /></div>`,
        );
        if (b.alt.trim()) textBlocks.push(`[${b.alt.trim()}]`);
        break;
      }
      case "divider": {
        const color = safeColor(b.color, "#e5e7eb");
        const my = Math.max(4, Math.min(64, Number(b.marginY) || 20));
        htmlBlocks.push(
          `<hr style="border:none;border-top:1px solid ${color};margin:${my}px 0;" />`,
        );
        textBlocks.push("---");
        break;
      }
      case "spacer": {
        const h = Math.max(4, Math.min(120, Number(b.height) || 24));
        htmlBlocks.push(`<div style="height:${h}px;line-height:${h}px;">&nbsp;</div>`);
        break;
      }
      case "callout": {
        const bg = safeColor(b.bgColor, "#f3f4f6");
        const border = safeColor(b.borderColor, "#d1d5db");
        const fg = safeColor(b.textColor, textColor);
        htmlBlocks.push(
          `<div style="margin:16px 0;padding:14px 16px;background-color:${bg};border:1px solid ${border};border-radius:8px;color:${fg};font-size:14px;line-height:1.55;">${
            b.title.trim()
              ? `<div style="font-weight:600;margin-bottom:4px;">${escapeHtmlPreservingGoTmpl(b.title)}</div>`
              : ""
          }<div>${nl2br(b.text)}</div></div>`,
        );
        textBlocks.push(b.title.trim() ? `${b.title.trim()}: ${b.text.trim()}` : b.text.trim());
        break;
      }
      case "code": {
        htmlBlocks.push(
          `<div style="margin:20px 0;padding:16px;background-color:#f3f4f6;border-radius:10px;text-align:${b.align};">${
            b.label.trim()
              ? `<div style="font-size:12px;color:#6b7280;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.06em;">${escapeHtmlPreservingGoTmpl(b.label)}</div>`
              : ""
          }<div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:28px;font-weight:700;letter-spacing:0.18em;color:#111827;">${escapeHtmlPreservingGoTmpl(b.value)}</div></div>`,
        );
        textBlocks.push(b.label.trim() ? `${b.label.trim()}: ${b.value}` : b.value);
        break;
      }
    }
  }

  const preheader = doc.previewText?.trim()
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtmlPreservingGoTmpl(doc.previewText.trim())}</div>`
    : "";

  const html = [
    encodeDocMeta(doc),
    preheader,
    `<div style="background-color:${pageBg};padding:${p.pagePadding}px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${textColor};">`,
    `<div style="max-width:${width}px;${heightCss}margin:${bodyMarginCss};background-color:${bodyBg};padding:${p.bodyPadding}px;border-radius:${p.borderRadius}px;box-sizing:border-box;">`,
    ...htmlBlocks,
    `</div>`,
    `</div>`,
  ]
    .filter(Boolean)
    .join("\n");

  const text = textBlocks.join("\n\n");
  return { html, text };
}
