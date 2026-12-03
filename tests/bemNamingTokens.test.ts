import postcss from "postcss";
import { describe, expect, it } from "vitest";

import type { BemOptions } from "../src/index";
import { bemNamingTokens } from "../src/postcss";

const processed = (css: string, options?: BemOptions): string =>
  postcss([bemNamingTokens(options)]).process(css, { from: undefined }).css;

describe("bemNamingTokens", () => {
  it("writes tokens as BEM classes in the convention's casing", () => {
    expect(
      processed(
        ".DjuiTabs:--part(tabList):--modifier(extraWide) { color: red }",
        { namespace: "djui", casing: { block: "pascal" } },
      ),
    ).toBe(".DjuiTabs__tab-list--extra-wide { color: red }");
  });

  it("writes a state as a modifier by default, and as a class of its own under state: 'class'", () => {
    const css = ".tabs:--part(tab):--state(isOpen) {}";

    expect(processed(css)).toBe(".tabs__tab--is-open {}");
    expect(processed(css, { state: "class" })).toBe(
      ":where(.tabs__tab).is-is-open {}",
    );
  });

  it("writes the selectors a kit's mixins compile to", () => {
    expect(
      processed(
        ".DjuiSwitch:not(:--modifier(bare)):has(:--part(input):focus-visible) {}\n.DjuiTabs :--part(tab):--modifier(selected) {}",
      ),
    ).toBe(
      ".DjuiSwitch:not(.DjuiSwitch--bare):has(.DjuiSwitch__input:focus-visible) {}\n.DjuiTabs .DjuiTabs__tab--selected {}",
    );
  });

  it("takes the convention's separators", () => {
    expect(
      processed(".card:--part(title):--modifier(wide) {}", {
        elementSeparator: "-",
        modifierSeparator: "_",
      }),
    ).toBe(".card-title_wide {}");
  });

  it("writes a token after a modifier's or a state's class from the node's class", () => {
    expect(processed(".tabs--solid:--modifier(dense) {}")).toBe(
      ".tabs--solid.tabs--dense {}",
    );
    expect(processed(".Tabs--solid:--state(open) {}")).toBe(
      ".Tabs--solid.Tabs--open {}",
    );
    expect(
      processed(".tabs.is-open:--modifier(a) {}", { state: "class" }),
    ).toBe(".tabs--a.is-open {}");
    expect(processed(".badge:has(:--state(open)) {}", { state: "class" })).toBe(
      ".badge:has(:where(.badge).is-open) {}",
    );
  });

  it("refuses a bad option when it is built", () => {
    expect(() => bemNamingTokens({ namespace: "dj ui" })).toThrow(
      "'namespace' must be a word",
    );
  });
});
