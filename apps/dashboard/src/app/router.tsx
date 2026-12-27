import { lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { createBrowserRouter, Link, Navigate, type RouteObject } from "react-router-dom";
const Welcome = lazy(() => import("@/features/welcome/Welcome"));
import { ProtectedRoute } from "@/features/auth/auth";
import AuthPage from "@/pages/Auth";
import { Contact, ForVisitors } from "@/pages/Visitor";
import Status from "@/pages/Status";
import { PageLoader } from "@/components/shared/Display";
import { ErrorBoundary, NotFound } from "@/components/shared/RouteErrors";
import { LegacyWorkspaceRoute, WorkspaceRoute } from "@/features/workspace/Layout";
import { AppResolver, Checklist, Dashboard } from "@/features/workspace/pages/Overview";
import { Empty } from "@/features/workspace/ui";
import { Setup, SetupGate } from "@/features/setup/Setup";

function lazyNamed<T extends Record<string, unknown>, K extends keyof T>(
  loader: () => Promise<T>,
  name: K,
) {
  return lazy(async () => ({
    default: (await loader())[name] as T[K] extends ComponentType<infer P>
      ? ComponentType<P>
      : ComponentType,
  }));
}

const CaptureDetail = lazyNamed(() => import("@/features/workspace/pages/Mail"), "CaptureDetail");
const Inbox = lazyNamed(() => import("@/features/workspace/pages/Mail"), "Inbox");
const MessageDetail = lazyNamed(() => import("@/features/workspace/pages/Mail"), "MessageDetail");
const MessageLog = lazyNamed(() => import("@/features/workspace/pages/Mail"), "MessageLog");
const Sandbox = lazyNamed(() => import("@/features/workspace/pages/Mail"), "Sandbox");
const Scheduled = lazyNamed(() => import("@/features/workspace/pages/Mail"), "Scheduled");
const Sent = lazyNamed(() => import("@/features/workspace/pages/Mail"), "Sent");
const UnknownQueue = lazyNamed(() => import("@/features/workspace/pages/Mail"), "UnknownQueue");

const DnsGuide = lazyNamed(() => import("@/features/workspace/pages/Domains"), "DnsGuide");
const DomainDetail = lazyNamed(() => import("@/features/workspace/pages/Domains"), "DomainDetail");
const Domains = lazyNamed(() => import("@/features/workspace/pages/Domains"), "Domains");

const Complaints = lazyNamed(() => import("@/features/workspace/pages/Workspace"), "Complaints");
const Mailboxes = lazyNamed(() => import("@/features/workspace/pages/Workspace"), "Mailboxes");
const Suppressions = lazyNamed(
  () => import("@/features/workspace/pages/Workspace"),
  "Suppressions",
);
const Senders = lazyNamed(() => import("@/features/workspace/pages/Senders"), "Senders");
const Tabbed = lazyNamed(() => import("@/features/workspace/pages/CampaignTabs"), "Tabbed");
const ScheduledCampaigns = lazyNamed(
  () => import("@/features/workspace/pages/ScheduledCampaigns"),
  "ScheduledCampaigns",
);
const NewsletterEditor = lazyNamed(
  () => import("@/features/workspace/pages/Newsletters"),
  "NewsletterEditor",
);
const Newsletters = lazyNamed(
  () => import("@/features/workspace/pages/Newsletters"),
  "Newsletters",
);
const Templates = lazyNamed(() => import("@/features/workspace/pages/Templates"), "Templates");
const Automations = lazyNamed(
  () => import("@/features/workspace/pages/Automations"),
  "Automations",
);
const Agent = lazyNamed(() => import("@/features/workspace/pages/Agent"), "Agent");
const Bulk = lazyNamed(() => import("@/features/workspace/pages/Bulk"), "Bulk");
const CampaignDetail = lazyNamed(() => import("@/features/workspace/pages/Bulk"), "CampaignDetail");
const NewCampaign = lazyNamed(() => import("@/features/workspace/pages/Bulk"), "NewCampaign");
const ContactDetail = lazyNamed(
  () => import("@/features/workspace/pages/Audience"),
  "ContactDetail",
);
const Contacts = lazyNamed(() => import("@/features/workspace/pages/Audience"), "Contacts");
const Members = lazyNamed(() => import("@/features/workspace/pages/Members"), "Members");
const ChatAnalytics = lazyNamed(() => import("@/features/workspace/pages/Chat"), "ChatAnalytics");
const ChatConversations = lazyNamed(
  () => import("@/features/workspace/pages/Chat"),
  "ChatConversations",
);
const ChatSnippets = lazyNamed(() => import("@/features/workspace/pages/Chat"), "ChatSnippets");
const ChatWidgets = lazyNamed(() => import("@/features/workspace/pages/Chat"), "ChatWidgets");
const CheckAddresses = lazyNamed(
  () => import("@/features/workspace/pages/Tools"),
  "CheckAddresses",
);
const RelayStatus = lazyNamed(() => import("@/features/workspace/pages/Tools"), "RelayStatus");
const FormFilters = lazyNamed(() => import("@/features/workspace/pages/Forms"), "FormFilters");
const FormInbox = lazyNamed(() => import("@/features/workspace/pages/Forms"), "FormInbox");
const Forms = lazyNamed(() => import("@/features/workspace/pages/Forms"), "Forms");
const ApiDocs = lazyNamed(() => import("@/features/workspace/pages/Developers"), "ApiDocs");
const ApiKeys = lazyNamed(() => import("@/features/workspace/pages/Developers"), "ApiKeys");
const WebhookDetail = lazyNamed(
  () => import("@/features/workspace/pages/Developers"),
  "WebhookDetail",
);
const Webhooks = lazyNamed(() => import("@/features/workspace/pages/Developers"), "Webhooks");
const Alerts = lazyNamed(() => import("@/features/workspace/pages/Admin"), "Alerts");
const Analytics = lazyNamed(() => import("@/features/workspace/pages/Admin"), "Analytics");
const Audit = lazyNamed(() => import("@/features/workspace/pages/Admin"), "Audit");
const MailServer = lazyNamed(() => import("@/features/workspace/pages/Admin"), "MailServer");
const Privacy = lazyNamed(() => import("@/features/workspace/pages/Admin"), "Privacy");
const Projects = lazyNamed(() => import("@/features/workspace/pages/Admin"), "Projects");
const System = lazyNamed(() => import("@/features/workspace/pages/Admin"), "System");
const Users = lazyNamed(() => import("@/features/workspace/pages/Admin"), "Users");
const SingleSignOn = lazyNamed(() => import("@/features/workspace/pages/Admin"), "SingleSignOn");
const DailyReportEmail = lazyNamed(
  () => import("@/features/workspace/pages/Admin"),
  "DailyReportEmail",
);
const ProjectDetail = lazy(() => import("@/features/mail/ProjectDetail"));
const SettingsPage = lazy(() => import("@/features/mail/Settings"));
const Profile = lazy(() => import("@/features/mail/Profile"));
const DomainClaims = lazyNamed(() => import("@/features/installation/Claims"), "DomainClaims");
const MtaQueue = lazyNamed(() => import("@/features/installation/MtaQueue"), "MtaQueue");
const MailHost = lazyNamed(() => import("@/features/installation/MailHost"), "MailHost");

const page = (el: ReactNode) => <Suspense fallback={<PageLoader />}>{el}</Suspense>;

function WorkspaceNotFound() {
  return (
    <Empty
      title="Page not found"
      description="This page does not exist in the workspace."
      action={
        <Link className="text-primary underline" to="../dashboard" relative="path">
          Go to the Dashboard
        </Link>
      }
    />
  );
}

const workspacePages: [string, ReactNode][] = [
  ["dashboard", <Dashboard />],
  ["setup", <Checklist />],
  ["inbox", <Inbox />],
  ["sent", <Sent />],
  [
    "scheduled",
    <Tabbed>
      <ScheduledCampaigns />
      <Scheduled />
    </Tabbed>,
  ],
  [
    "contacts",
    <Tabbed>
      <Contacts />
    </Tabbed>,
  ],
  [
    "newsletters",
    <Tabbed>
      <Newsletters />
    </Tabbed>,
  ],
  ["newsletters/:id", <NewsletterEditor />],
  ["contacts/:id", <ContactDetail />],
  ["chat", <ChatWidgets />],
  ["chat/conversations", <ChatConversations />],
  ["chat/snippets", <ChatSnippets />],
  ["chat/analytics", <ChatAnalytics />],
  ["forms", <Forms />],
  ["forms/submissions", <FormInbox />],
  ["forms/filters", <FormFilters />],
  ["lists", <Navigate to="../contacts" replace />],
  ["segments", <Navigate to="../contacts" replace />],
  ["members", <Members />],
  ["verify", <CheckAddresses />],
  ["relay", <RelayStatus />],
  [
    "bulk",
    <Tabbed>
      <Bulk />
    </Tabbed>,
  ],
  ["bulk/new", <NewCampaign />],
  ["bulk/:id", <CampaignDetail />],
  ["captures", <Sandbox />],
  ["captures/:id", <CaptureDetail />],
  ["domains", <Domains />],
  ["domains/:id", <DomainDetail />],
  ["dns-guide", <DnsGuide />],
  ["mailboxes", <Mailboxes />],
  ["senders", <Senders />],
  ["templates", <Templates />],
  ["automations", <Automations />],
  ["agent", <Agent />],
  ["suppressions", <Suppressions />],
  ["complaints", <Complaints />],
  ["keys", <ApiKeys />],
  ["webhooks", <Webhooks />],
  ["webhooks/:id", <WebhookDetail />],
  ["messages", <MessageLog />],
  ["messages/:id", <MessageDetail />],
  ["unknown", <UnknownQueue />],
  ["api-docs", <ApiDocs />],
  ["projects", <Projects />],
  ["projects/:name", <ProjectDetail />],
  ["users", <Users />],
  ["mail-server", <MailServer />],
  ["domain-claims", <DomainClaims />],
  ["mta-queue", <MtaQueue />],
  ["mail-host", <MailHost />],
  ["sso", <SingleSignOn />],
  ["analytics", <Analytics />],
  ["report-email", <DailyReportEmail />],
  ["alerts", <Alerts />],
  ["system", <System />],
  ["platform", <Navigate to="../system" replace />],
  ["audit", <Audit />],
  ["settings", <SettingsPage />],
  ["profile", <Profile />],
  ["privacy", <Privacy />],
];

// Old flat routes from before the workspace: send them to the resolver.
const legacy = [
  "dashboard",
  "messages",
  "messages/:id",
  "projects",
  "projects/:name",
  "keys",
  "senders",
  "templates",
  "templates/:id",
  "inbound",
  "inbound/:id",
  "inbound-addresses",
  "webhooks",
  "webhook-deliveries",
  "suppressions",
  "bounces",
  "alerts",
  "alert-channels",
  "domains",
  "dns",
  "sandbox",
  "sandbox/:id",
  "analytics",
  "audit",
  "users",
];

const routes: RouteObject[] = [
  { path: "/setup", element: <Setup /> },
  { path: "/", element: page(<Welcome />) },
  {
    path: "/app",
    errorElement: <ErrorBoundary />,
    element: (
      <ProtectedRoute>
        <AppResolver />
      </ProtectedRoute>
    ),
  },
  {
    path: "/p/:project",
    errorElement: <ErrorBoundary />,
    element: (
      <ProtectedRoute>
        <WorkspaceRoute />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      ...workspacePages.map(([path, el]) => ({ path, element: page(el) })),
      { path: "*", element: <WorkspaceNotFound /> },
    ],
  },
  ...(["live", "sandbox"] as const).map((mode) => ({
    path: `/p/:project/${mode}/*`,
    element: (
      <ProtectedRoute>
        <LegacyWorkspaceRoute mode={mode} />
      </ProtectedRoute>
    ),
  })),
  { path: "/settings", element: <Navigate to="/app?next=settings" replace /> },
  { path: "/profile", element: <Navigate to="/app?next=profile" replace /> },
  { path: "/privacy", element: <Navigate to="/app?next=privacy" replace /> },
  ...legacy.map((path) => ({ path: "/" + path, element: <Navigate to="/app" replace /> })),
  ...["login", "forgot-password", "reset-password"].map((path) => ({
    path,
    element: <AuthPage mode={path} />,
  })),
  { path: "/for-visitors", element: <ForVisitors /> },
  { path: "/contact", element: <Contact /> },
  { path: "403", element: <Status code="403" title="Access Denied" /> },
  { path: "404", element: <Status code="404" title="Page Not Found" /> },
  { path: "500", element: <Status code="500" title="Server Error" /> },
  { path: "*", element: <NotFound /> },
];

// Every visit to an installation with no user goes to the first-run setup.
export const router = createBrowserRouter([
  { element: <SetupGate />, errorElement: <ErrorBoundary />, children: routes },
]);
