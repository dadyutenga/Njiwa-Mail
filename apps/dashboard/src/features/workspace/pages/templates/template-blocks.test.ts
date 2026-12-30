import { expect, it } from "vitest";
import {
  compileVisualDoc,
  createBlock,
  createEmptyDoc,
  localeVisualOutOfSync,
  parseVisualDoc,
} from "./template-blocks";

function compiledStudio() {
  const doc = createEmptyDoc();
  const block = createBlock("text");
  if (block.type !== "text") throw new Error("expected a text block");
  block.text = "Original studio body";
  doc.blocks = [block];
  return compileVisualDoc(doc);
}

it("round-trips a compiled studio document", () => {
  const compiled = compiledStudio();
  expect(parseVisualDoc(compiled.html)?.blocks).toHaveLength(1);
  expect(localeVisualOutOfSync(compiled.html, compiled.text)).toBe(false);
});

it("detects code-view edits that leave a stale studio marker", () => {
  const compiled = compiledStudio();
  const edited = compiled.html.replace("Original studio body", "Hand-edited studio body");
  expect(parseVisualDoc(edited)?.blocks[0]).toMatchObject({ text: "Original studio body" });
  expect(localeVisualOutOfSync(edited, compiled.text)).toBe(true);
  expect(localeVisualOutOfSync(compiled.html, "Hand-edited plain text")).toBe(true);
});
