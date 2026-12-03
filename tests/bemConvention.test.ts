import { describe, expect, it } from "vitest";

import { bemConvention } from "../src/index";

describe("bemConvention", () => {
  it("writes kebab case with the default separators", () => {
    const convention = bemConvention();
    const block = convention.component("IconButton");
    const element = convention.part(block, "iconLabel");

    expect(block).toBe("icon-button");
    expect(element).toBe("icon-button__icon-label");
    expect(convention.modifier(element, "extraLarge")).toBe(
      "icon-button__icon-label--extra-large",
    );
    expect(convention.state(element, "isOpen")).toBe(
      "icon-button__icon-label--is-open",
    );
    expect(convention.stateIncludesBase).toBe(true);
    expect(convention.separators).toEqual({ part: "__", modifier: "--" });
  });

  it("takes other separators", () => {
    const convention = bemConvention({
      elementSeparator: "-",
      modifierSeparator: "_",
    });

    expect(convention.part("card", "title")).toBe("card-title");
    expect(convention.modifier("card", "wide")).toBe("card_wide");
    expect(convention.state("card", "open")).toBe("card_open");
    expect(convention.separators).toEqual({ part: "-", modifier: "_" });
  });

  it("writes a state as a class of its own under state: 'class'", () => {
    const convention = bemConvention({ state: "class" });

    expect(convention.state("card", "isOpen")).toBe("is-is-open");
    expect(convention.state("card", "open")).toBe("is-open");
    expect(convention.stateIncludesBase).toBe(false);
    expect(
      bemConvention({ state: "class", statePrefix: "has-" }).state(
        "card",
        "error",
      ),
    ).toBe("has-error");
  });

  it("cases each part as its casing says", () => {
    const convention = bemConvention({
      casing: {
        block: "pascal",
        element: "camel",
        modifier: { case: "snake", letters: "upper" },
        state: "verbatim",
      },
    });
    const block = convention.component("icon-button");

    expect(block).toBe("IconButton");
    expect(convention.part(block, "icon-label")).toBe("IconButton__iconLabel");
    expect(convention.modifier(block, "extraLarge")).toBe(
      "IconButton--EXTRA_LARGE",
    );
    expect(convention.state(block, "is_Open")).toBe("IconButton--is_Open");
  });

  it("puts the namespace in front of a block before casing", () => {
    expect(bemConvention({ namespace: "djui" }).component("Button")).toBe(
      "djui-button",
    );
    expect(
      bemConvention({
        namespace: "djui",
        casing: { block: "pascal" },
      }).component("Button"),
    ).toBe("DjuiButton");
    expect(
      bemConvention({
        namespace: "djui",
        casing: { block: "verbatim" },
      }).component("Button"),
    ).toBe("djuiButton");
  });

  it("leaves the namespace out of a cased name, and casing out of an exact one", () => {
    const convention = bemConvention({
      namespace: "djui",
      casing: { block: "pascal" },
    });

    expect(convention.component("icon-button", "cased")).toBe("IconButton");
    expect(convention.component("icon-button", "exact")).toBe("icon-button");
    expect(convention.part("Card", "cardTitle", "exact")).toBe(
      "Card__cardTitle",
    );
    expect(convention.modifier("Card", "isWide", "exact")).toBe("Card--isWide");
    expect(convention.state("Card", "isOpen", "exact")).toBe("Card--isOpen");
  });

  it("takes no options, and a known option left undefined, as the defaults", () => {
    expect(bemConvention(null as unknown as undefined).component("Tabs")).toBe(
      "tabs",
    );
    expect(
      bemConvention({
        elementSeparator: undefined,
        modifierSeparator: undefined,
        state: undefined,
        statePrefix: undefined,
        casing: undefined,
        namespace: undefined,
      }).part("tabs", "tabList"),
    ).toBe("tabs__tab-list");
    expect(
      bemConvention({ state: "class", statePrefix: "" }).state("tabs", "open"),
    ).toBe("open");
  });

  it("writes a single name on its own", () => {
    const convention = bemConvention();

    expect(convention.partName("iconLabel")).toBe("icon-label");
    expect(convention.modifierName("extraLarge")).toBe("extra-large");
    expect(convention.stateName("isOpen")).toBe("is-open");
    expect(convention.partName("iconLabel", "exact")).toBe("iconLabel");
    expect(convention.modifierName("extraLarge", "exact")).toBe("extraLarge");
    expect(convention.stateName("isOpen", "exact")).toBe("isOpen");
  });

  it("refuses an option that holds a value it does not take", () => {
    expect(() =>
      bemConvention({ state: "prefix" as unknown as "class" }),
    ).toThrow("'state' must be 'modifier' or 'class'; got \"prefix\"");
    expect(() => bemConvention({ namespace: "-" })).toThrow(
      "'namespace' must be a word",
    );
    expect(() => bemConvention({ namspace: "djui" } as object)).toThrow(
      "'namspace' is not an option; the options are 'elementSeparator', 'modifierSeparator', 'state', 'statePrefix', 'casing', 'namespace'",
    );
    expect(() => bemConvention({ elementSeparator: " " })).toThrow(
      "'elementSeparator' must be a word of letters, digits, hyphens and underscores; got \" \"",
    );
    expect(() =>
      bemConvention({ modifierSeparator: 5 as unknown as string }),
    ).toThrow("'modifierSeparator' must be a word");
    expect(() => bemConvention({ statePrefix: "is " })).toThrow(
      "'statePrefix' must be empty or a word of letters, digits, hyphens and underscores; got \"is \"",
    );
    expect(() => bemConvention("bem" as unknown as object)).toThrow(
      "the options must be an object",
    );
    expect(() => bemConvention({ namespace: "dj ui" })).toThrow(
      "'namespace' must be a word of letters, digits, hyphens and underscores, such as 'djui'; got \"dj ui\"",
    );
    expect(() =>
      bemConvention({ casing: { block: "title" as unknown as "pascal" } }),
    ).toThrow(
      "'casing.block' must be a case, one of 'kebab', 'snake', 'camel', 'pascal', 'verbatim', or an object with a 'case' of one of them; got 'title'",
    );
    expect(() =>
      bemConvention({ casing: { component: "pascal" } as object }),
    ).toThrow(
      "'casing' has no 'component' part; it takes 'block', 'element', 'modifier', 'state'",
    );
  });
});
