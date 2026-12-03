import { describe, expect, it } from "vitest";

import { createBem, createBemNaming } from "../src/index";

describe("createBem states and selectors", () => {
  const bem = createBem("DjuiTabs");

  it("writes a state as a modifier, after the modifiers", () => {
    expect(bem("tab", "solid", "selected")).toBe(
      "DjuiTabs__tab DjuiTabs__tab--solid DjuiTabs__tab--selected",
    );
    expect(bem(undefined, undefined, { open: true, busy: false })).toBe(
      "DjuiTabs DjuiTabs--open",
    );
  });

  it("gives the selector of a node", () => {
    expect(bem.selector()).toBe(".DjuiTabs");
    expect(bem.selector("tab")).toBe(".DjuiTabs__tab");
    expect(bem.selector("tab", "solid")).toBe(".DjuiTabs__tab--solid");
    expect(bem.selector("tab", undefined, "selected")).toBe(
      ".DjuiTabs__tab--selected",
    );
  });

  it("writes selectors with custom separators", () => {
    const custom = createBem("block", {
      elementSeparator: "-",
      modifierSeparator: "_",
    });

    expect(custom.selector("element", "modifier")).toBe(
      ".block-element_modifier",
    );
  });
});

describe("createBemNaming", () => {
  it("writes every name in the convention's casing, the block with its namespace", () => {
    const { createBem: createNamedBem } = createBemNaming({
      namespace: "djui",
      casing: { block: "pascal" },
    });
    const bem = createNamedBem("tabs");

    expect(bem()).toBe("DjuiTabs");
    expect(bem("tabList", "extraWide")).toBe(
      "DjuiTabs__tab-list DjuiTabs__tab-list--extra-wide",
    );
    expect(bem.selector("tabList")).toBe(".DjuiTabs__tab-list");
  });

  it("writes kebab case without options, as the convention's defaults say", () => {
    const bem = createBemNaming().createBem("IconButton");

    expect(bem("iconLabel")).toBe("icon-button__icon-label");
  });

  it("writes a state as a class of its own under state: 'class'", () => {
    const bem = createBemNaming({ state: "class" }).createBem("tabs");

    expect(bem("tab", "solid", { isSelected: true })).toBe(
      "tabs__tab tabs__tab--solid is-is-selected",
    );
    expect(bem("tab", undefined, "selected")).toBe("tabs__tab is-selected");
    expect(bem.selector("tab", undefined, "selected")).toBe(
      ".tabs__tab.is-selected",
    );
  });

  it("exposes the convention for a single class", () => {
    const naming = createBemNaming({ namespace: "djui" });
    const bem = naming.createBem("tabs");

    expect(naming.convention.modifier(bem("tab"), "isSelected")).toBe(
      "djui-tabs__tab--is-selected",
    );
  });

  it("validates names as createBem does", () => {
    const { createBem: createNamedBem } = createBemNaming();

    expect(() => createNamedBem("my block")).toThrow(
      'BEM block name "my block" should not contain spaces.',
    );
    expect(() => createNamedBem("tabs")("tab", "a b")).toThrow(
      "To add multiple modifiers, pass an array of strings instead.",
    );
  });

  it("refuses a bad option when it is configured", () => {
    expect(() => createBemNaming({ namespace: "dj ui" })).toThrow(
      "'namespace' must be a word",
    );
  });
});
