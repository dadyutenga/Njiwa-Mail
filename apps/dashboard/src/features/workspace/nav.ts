import {
  Activity,
  AlertOctagon,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Cable,
  ClipboardCheck,
  ClipboardList,
  Contact,
  FileText,
  FolderKanban,
  Mail,
  Globe,
  HelpCircle,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LibraryBig,
  ListChecks,
  LogIn,
  Mailbox,
  MessageCircle,
  MessageSquareText,
  MessagesSquare,
  ScrollText,
  Send,
  Server,
  Settings,
  Reply,
  ScanSearch,
  ShieldBan,
  ShieldAlert,
  ShieldCheck,
  TestTube2,
  UserRoundCheck,
  Users,
  Webhook,
} from "lucide-react";
import type { ComponentType } from "react";

export type NavItem = {
  path: string; // relative to /p/{project}/
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  badge?: "unread";
  /** Other pages this entry stands for (its tabs). */
  also?: string[];
  /** Only installation operators see this entry. */
  operator?: boolean;
  /** Hidden unless the server turned this feature on. */
  feature?: "forms" | "chat";
  /** Opens the public documentation site in a new tab instead of a page here. */
  external?: "docs";
};
export type NavGroup = {
  label: string;
  items: NavItem[];
  /** Secondary groups start collapsed unless one of their routes is active. */
  collapsible?: boolean;
};

export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { path: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { path: "setup", label: "Getting started", icon: ListChecks },
    ],
  },
  {
    label: "Mail",
    items: [
      { path: "inbox", label: "Inbox", icon: Inbox, badge: "unread" },
      { path: "sent", label: "Sent", icon: Send },
      {
        path: "contacts",
        label: "Campaigns & Audience",
        icon: Contact,
        also: ["bulk", "scheduled", "newsletters"],
      },
      { path: "captures", label: "Sandbox", icon: TestTube2 },
    ],
  },
  {
    label: "Agents",
    items: [{ path: "agent", label: "Agent", icon: Bot }],
  },
  {
    label: "Forms",
    collapsible: true,
    items: [
      { path: "forms", label: "Forms", icon: ClipboardList, feature: "forms" },
      { path: "forms/submissions", label: "Form inbox", icon: MessageSquareText, feature: "forms" },
      { path: "forms/filters", label: "Spam filters", icon: ShieldAlert, feature: "forms" },
    ],
  },
  {
    label: "Chat",
    collapsible: true,
    items: [
      { path: "chat", label: "Live chat", icon: MessagesSquare, feature: "chat" },
      { path: "chat/conversations", label: "Conversations", icon: MessageCircle, feature: "chat" },
      { path: "chat/snippets", label: "Canned replies", icon: Reply, feature: "chat" },
      { path: "chat/analytics", label: "Chat analytics", icon: BarChart3, feature: "chat" },
    ],
  },
  {
    label: "Workspace",
    collapsible: true,
    items: [
      { path: "domains", label: "Domains", icon: Globe },
      { path: "mailboxes", label: "Mailboxes", icon: Mailbox },
      { path: "senders", label: "Sender addresses", icon: UserRoundCheck },
      { path: "templates", label: "Templates", icon: FileText },
      { path: "automations", label: "Automations", icon: Bot },
      { path: "members", label: "Members", icon: Users },
      { path: "suppressions", label: "Suppressions", icon: ShieldBan },
      { path: "verify", label: "Check addresses", icon: ScanSearch },
      { path: "complaints", label: "Complaints", icon: AlertOctagon },
      { path: "dns-guide", label: "DNS setup guide", icon: HelpCircle },
    ],
  },
  {
    label: "Developers",
    collapsible: true,
    items: [
      { path: "keys", label: "API keys", icon: KeyRound },
      { path: "relay", label: "SMTP relay", icon: Cable },
      { path: "webhooks", label: "Webhooks", icon: Webhook },
      { path: "messages", label: "Message log", icon: ScrollText },
      { path: "unknown", label: "Unknown queue", icon: ClipboardCheck },
      { path: "api-docs", label: "API docs", icon: BookOpen },
      { path: "docs", label: "Documentation", icon: LibraryBig, external: "docs" },
    ],
  },
  {
    label: "Admin",
    collapsible: true,
    items: [
      { path: "projects", label: "Projects", icon: FolderKanban },
      { path: "users", label: "Users", icon: Users, operator: true },
      { path: "sso", label: "Single sign-on", icon: LogIn, operator: true },
      { path: "mail-server", label: "Delivery infrastructure", icon: Server, operator: true },
      { path: "domain-claims", label: "Domain ownership", icon: Globe, operator: true },
      { path: "mta-queue", label: "Mail queue", icon: ListChecks, operator: true },
      { path: "mail-host", label: "Mail host", icon: Server, operator: true },
      { path: "analytics", label: "Analytics", icon: BarChart3 },
      { path: "alerts", label: "Alerts", icon: Bell },
      { path: "report-email", label: "Report schedules", icon: Mail, operator: true },
      { path: "system", label: "System", icon: Activity },
      { path: "audit", label: "Audit log", icon: ShieldCheck },
      { path: "settings", label: "Settings", icon: Settings },
    ],
  },
];

/** Labels for detail pages, used by breadcrumbs. */
export const detailLabels: Record<string, string> = {
  profile: "Profile",
  privacy: "Recipient privacy",
  new: "New",
};

export function findNav(segment: string): { group: NavGroup; item: NavItem } | undefined {
  for (const group of navGroups) {
    const item = group.items.find((i) => i.path === segment || i.also?.includes(segment));
    if (item) return { group, item };
  }
  return undefined;
}
