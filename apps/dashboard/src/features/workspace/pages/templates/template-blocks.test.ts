import { expect, it } from "vitest";
import {
  compileVisualDoc,
  createBlock,
  createEmptyDoc,
  localeHasRawHtml,
  parseVisualDoc,
} from "./template-blocks";

it("treats imported HTML without a studio marker as raw", () => {
  expect(localeHasRawHtml("<p>Keep this original body</p>", "Keep this original body")).toBe(true);
  expect(localeHasRawHtml("", "plain text only")).toBe(true);
  expect(localeHasRawHtml("", "")).toBe(false);
});

it("does not treat a compiled studio document as raw HTML", () => {
  const doc = createEmptyDoc();
  doc.blocks = [createBlock("text")];
  const compiled = compileVisualDoc(doc);
  expect(parseVisualDoc(compiled.html)?.blocks).toHaveLength(1);
  expect(localeHasRawHtml(compiled.html, compiled.text)).toBe(false);
});
