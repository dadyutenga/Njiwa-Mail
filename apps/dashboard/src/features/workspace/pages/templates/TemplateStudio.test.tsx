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

function compiledStudio() {
  const doc = createEmptyDoc();
  const block = createBlock("text");
  if (block.type !== "text") throw new Error("expected a text block");
  block.text = "Original studio body";
  doc.blocks = [block];
  return compileVisualDoc(doc);
}

function studioRecord(html: string, text: string, subject = "Your receipt") {
  return {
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
          en: { subject, html, text },
        },
      },
    ],
  };
}

function renderStudio(
  getRecord: () => Record<string, unknown>,
  sendImpl?: (path: string, method: string, payload?: unknown) => Promise<unknown>,
) {
  vi.spyOn(admin, "get").mockImplementation(async (path: string) => {
    if (path.includes("/templates/tpl-1")) return getRecord() as never;
    if (path.includes("/senders")) return { items: [] } as never;
    if (path.includes("/template-styles")) return { items: [] } as never;
    return { items: [] } as never;
  });
  const send = vi.spyOn(admin, "send").mockImplementation(async (path, method, payload) => {
    if (sendImpl) return (await sendImpl(path, method, payload)) as never;
    return { version: 1 } as never;
  });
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

it("keeps code-view HTML edits instead of recompiling a stale visual canvas", async () => {
  const compiled = compiledStudio();
  const send = renderStudio(() => studioRecord(compiled.html, compiled.text));

  await screen.findByLabelText("Subject");
  fireEvent.click(screen.getByRole("button", { name: "Code view" }));
  const html = await screen.findByLabelText("HTML body");
  const edited = compiled.html.replace("Original studio body", "Hand-edited studio body");
  fireEvent.change(html, { target: { value: edited } });

  expect(screen.getByRole("button", { name: "Visual editor" })).toBeDisabled();
  expect(
    screen.getByText(
      "This language no longer matches the visual editor. Edit it in code view so those changes are kept.",
    ),
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
  await waitFor(() =>
    expect(send).toHaveBeenCalledWith(
      "/w/demo/live/templates/tpl-1/draft",
      "PUT",
      expect.objectContaining({
        content: {
          en: expect.objectContaining({ html: edited }),
        },
      }),
    ),
  );
});

it("keeps edits typed while a draft save is in flight", async () => {
  const compiled = compiledStudio();
  let record = studioRecord(compiled.html, compiled.text);
  let resolveSave: (() => void) | undefined;
  renderStudio(
    () => record,
    async (path, _method, payload) => {
      if (String(path).includes("/draft")) {
        await new Promise<void>((resolve) => {
          resolveSave = resolve;
        });
        const body = payload as {
          content: { en: { subject: string; html: string; text: string } };
        };
        record = studioRecord(body.content.en.html, body.content.en.text, body.content.en.subject);
      }
      return { version: 1 };
    },
  );

  const subject = await screen.findByLabelText("Subject");
  fireEvent.change(subject, { target: { value: "Saved subject" } });
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
  await waitFor(() => expect(resolveSave).toBeTypeOf("function"));
  fireEvent.change(screen.getByLabelText("Subject"), { target: { value: "Edited while saving" } });
  const getsBefore = vi.mocked(admin.get).mock.calls.length;
  resolveSave?.();
  await waitFor(() => expect(vi.mocked(admin.get).mock.calls.length).toBeGreaterThan(getsBefore));
  await new Promise((r) => setTimeout(r, 50));

  expect(screen.getByLabelText("Subject")).toHaveValue("Edited while saving");
  expect(screen.getByRole("button", { name: "Save draft" })).toBeInTheDocument();
});
