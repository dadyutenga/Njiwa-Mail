import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { admin } from "@/lib/admin-api";
import { WorkspaceProvider } from "@/features/workspace/context";
import { compileVisualDoc, createBlock, createEmptyDoc } from "./template-blocks";
import { TemplateStudio } from "./TemplateStudio";

afterEach(() => {
  vi.restoreAllMocks();
});

const rawHtml = "<p>Keep this original body</p>";
const rawText = "Keep this original body";

function studioDocHtml() {
  const doc = createEmptyDoc();
  doc.blocks = [createBlock("text")];
  return compileVisualDoc(doc);
}

function openStudio(record: Record<string, unknown>) {
  vi.spyOn(admin, "get").mockImplementation(async (path: string) => {
    if (path.includes("/templates/tpl-1")) return record as never;
    if (path.includes("/senders"))
      return {
        items: [
          {
            id: "snd-1",
            email: "hello@example.org",
            status: "verified",
          },
        ],
      } as never;
    if (path.includes("/template-styles")) return { items: [] } as never;
    return { items: [] } as never;
  });
  const send = vi.spyOn(admin, "send").mockResolvedValue(undefined as never);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <WorkspaceProvider project="demo">
          <TemplateStudio id="tpl-1" onBack={() => undefined} onOpenStyles={() => undefined} />
        </WorkspaceProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
  return send;
}

it("keeps imported HTML when a raw template is saved from the studio", async () => {
  const send = openStudio({
    id: "tpl-1",
    slug: "receipt",
    description: "",
    project: "demo",
    archived: false,
    default_sender: "hello@example.org",
    versions: [
      {
        version: 1,
        published_at: null,
        created_at: "2026-12-28T00:00:00Z",
        variable_schema: [],
        content: {
          en: { subject: "Your receipt", html: rawHtml, text: rawText },
        },
      },
    ],
  });

  const html = await screen.findByLabelText("HTML body");
  expect(html).toHaveValue(rawHtml);
  expect(screen.queryByRole("button", { name: "Reply-To" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Visual editor" }));
  expect(screen.getByLabelText("HTML body")).toHaveValue(rawHtml);

  fireEvent.change(screen.getByLabelText("Subject"), { target: { value: "Updated receipt" } });
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));

  await waitFor(() =>
    expect(send).toHaveBeenCalledWith(
      "/w/demo/live/templates/tpl-1/draft",
      "PUT",
      expect.objectContaining({
        content: {
          en: { subject: "Updated receipt", html: rawHtml, text: rawText },
        },
      }),
    ),
  );
});

it("keeps Kiswahili HTML when English is a studio document", async () => {
  const compiled = studioDocHtml();
  const send = openStudio({
    id: "tpl-1",
    slug: "receipt",
    description: "",
    project: "demo",
    archived: false,
    versions: [
      {
        version: 1,
        published_at: null,
        created_at: "2026-12-28T00:00:00Z",
        variable_schema: [],
        content: {
          en: { subject: "Your receipt", html: compiled.html, text: compiled.text },
          sw: { subject: "Risiti yako", html: rawHtml, text: rawText },
        },
      },
    ],
  });

  await screen.findByLabelText("Subject");
  fireEvent.click(screen.getByRole("button", { name: "English" }));
  fireEvent.click(await screen.findByRole("button", { name: "Kiswahili" }));

  const html = await screen.findByLabelText("HTML body");
  expect(html).toHaveValue(rawHtml);
  fireEvent.change(screen.getByLabelText("Subject"), { target: { value: "Risiti mpya" } });
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));

  await waitFor(() =>
    expect(send).toHaveBeenCalledWith(
      "/w/demo/live/templates/tpl-1/draft",
      "PUT",
      expect.objectContaining({
        content: expect.objectContaining({
          sw: { subject: "Risiti mpya", html: rawHtml, text: rawText },
        }),
      }),
    ),
  );
});

it("pins the default sender through the dedicated template endpoint", async () => {
  const compiled = studioDocHtml();
  const send = openStudio({
    id: "tpl-1",
    slug: "receipt",
    description: "",
    project: "demo",
    archived: false,
    default_sender: "",
    versions: [
      {
        version: 1,
        published_at: null,
        created_at: "2026-12-28T00:00:00Z",
        variable_schema: [],
        content: {
          en: { subject: "Your receipt", html: compiled.html, text: compiled.text },
        },
      },
    ],
  });

  const from = await screen.findByLabelText("From");
  fireEvent.change(from, { target: { value: "hello@example.org" } });
  await waitFor(() =>
    expect(send).toHaveBeenCalledWith("/w/demo/live/templates/tpl-1/default-sender", "PUT", {
      email: "hello@example.org",
    }),
  );
});
