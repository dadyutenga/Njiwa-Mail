import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { admin } from "@/lib/admin-api";
import { WorkspaceProvider } from "@/features/workspace/context";
import { Templates } from "./Templates";

afterEach(() => {
  vi.restoreAllMocks();
});

it("creates a template with a valid starter draft the API will accept", async () => {
  vi.spyOn(admin, "get").mockImplementation(async (path: string) => {
    if (path.includes("/templates?")) return { items: [], has_more: false } as never;
    return { items: [] } as never;
  });
  const send = vi.spyOn(admin, "send").mockImplementation(async (path: string) => {
    if (path.endsWith("/templates")) return { id: "tpl-new" } as never;
    return undefined as never;
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <WorkspaceProvider project="demo">
          <Templates />
        </WorkspaceProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );

  fireEvent.click(await screen.findByRole("button", { name: "New template" }));
  fireEvent.change(screen.getByPlaceholderText("welcome"), { target: { value: "welcome" } });
  fireEvent.click(screen.getByRole("button", { name: "Create" }));

  await waitFor(() => expect(send).toHaveBeenCalledTimes(2));
  expect(send).toHaveBeenNthCalledWith(1, "/w/demo/live/templates", "POST", {
    slug: "welcome",
    description: "",
  });
  const draft = send.mock.calls[1];
  expect(draft[0]).toBe("/w/demo/live/templates/tpl-new/draft");
  expect(draft[1]).toBe("PUT");
  const body = draft[2] as {
    content: { en: { subject: string; html: string; text: string } };
  };
  expect(body.content.en.subject.length).toBeGreaterThan(0);
  expect(body.content.en.html.length).toBeGreaterThan(0);
  expect(body.content.en.text.length).toBeGreaterThan(0);
});
