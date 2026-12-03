import { describe, expect, it } from "vitest";

import { createBem, createBemFactory } from "../src/index";

describe("createBem", () => {
  const bem = createBem("DjuiBadge");

  it("returns the block class when called with no arguments", () => {
    expect(bem()).toBe("DjuiBadge");
  });

  it("returns the element class", () => {
    expect(bem("label")).toBe("DjuiBadge__label");
  });

  it("includes the base class alongside a string modifier", () => {
    expect(bem("label", "large")).toBe(
      "DjuiBadge__label DjuiBadge__label--large",
    );
  });

  it("applies a string modifier to the block when element is undefined", () => {
    expect(bem(undefined, "solid")).toBe("DjuiBadge DjuiBadge--solid");
  });

  it("supports an array of modifiers", () => {
    expect(bem("label", ["large", "primary"])).toBe(
      "DjuiBadge__label DjuiBadge__label--large DjuiBadge__label--primary",
    );
  });

  it("supports a Record<string, boolean> of modifiers, keeping only enabled ones", () => {
    expect(bem(undefined, { solid: true, soft: false })).toBe(
      "DjuiBadge DjuiBadge--solid",
    );
  });

  it("supports Record modifiers on elements", () => {
    expect(bem("label", { large: true, hidden: false, primary: true })).toBe(
      "DjuiBadge__label DjuiBadge__label--large DjuiBadge__label--primary",
    );
  });

  it("returns just the base class when all Record modifiers are disabled", () => {
    expect(bem("label", { large: false })).toBe("DjuiBadge__label");
  });

  it("applies Record modifiers by truthiness, not strict boolean", () => {
    const solid: boolean | undefined = undefined;
    const active: boolean | undefined = true;
    expect(bem(undefined, { solid, active })).toBe(
      "DjuiBadge DjuiBadge--active",
    );
    expect(bem(undefined, { a: 0, b: "", c: 1, d: "x" })).toBe(
      "DjuiBadge DjuiBadge--c DjuiBadge--d",
    );
  });

  it("returns just the base class for an empty modifier array", () => {
    expect(bem("label", [])).toBe("DjuiBadge__label");
  });

  describe("custom separators", () => {
    it("uses configured separators", () => {
      const customBem = createBem("block", {
        elementSeparator: "-",
        modifierSeparator: "_",
      });

      expect(customBem("element", "modifier")).toBe(
        "block-element block-element_modifier",
      );
    });

    it("falls back to defaults for separators left undefined", () => {
      const customBem = createBem("block", { elementSeparator: "-" });

      expect(customBem("element", "modifier")).toBe(
        "block-element block-element--modifier",
      );
    });
  });

  describe("validation", () => {
    it("throws when the block name contains spaces", () => {
      expect(() => createBem("my block")).toThrow(
        'BEM block name "my block" should not contain spaces.',
      );
    });

    it("throws when the block name contains invalid characters", () => {
      expect(() => createBem("block!")).toThrow("contains invalid characters");
    });

    it("throws when the element name is invalid", () => {
      expect(() => bem("el ement")).toThrow(
        'BEM element name "el ement" should not contain spaces.',
      );
    });

    it("throws when a string modifier contains spaces, suggesting arrays", () => {
      expect(() => bem("label", "large primary")).toThrow(
        "To add multiple modifiers, pass an array of strings instead.",
      );
    });

    it("throws when an array modifier entry is invalid", () => {
      expect(() => bem("label", ["ok", "not ok"])).toThrow(
        "should not contain spaces",
      );
    });

    it("throws when an enabled Record modifier key is invalid", () => {
      expect(() => bem("label", { "not/ok": true })).toThrow(
        "contains invalid characters",
      );
    });

    it("does not validate disabled Record modifier keys", () => {
      expect(bem("label", { "not/ok": false })).toBe("DjuiBadge__label");
    });
  });
});

describe("createBemFactory", () => {
  it("bakes separators into every generated function", () => {
    const bemFactory = createBemFactory({
      elementSeparator: "-",
      modifierSeparator: "_",
    });
    const bem = bemFactory("block");

    expect(bem("element", "modifier")).toBe(
      "block-element block-element_modifier",
    );
  });

  it("uses defaults when called without config", () => {
    const bemFactory = createBemFactory();

    expect(bemFactory("block")("element")).toBe("block__element");
  });
});

describe("createBem as 2.1.0 took its arguments", () => {
  it("takes separators as they are given", () => {
    expect(
      createBem("b", {
        elementSeparator: " ",
        modifierSeparator: 5 as unknown as string,
      })("e", "m"),
    ).toBe("b e b e5m");
    expect(createBem("b", null as unknown as undefined)("e", "m")).toBe(
      "b__e b__e--m",
    );
  });

  it("writes falsy entries of a modifier array as they are", () => {
    expect(createBem("b")("e", ["a", "", undefined as unknown as string])).toBe(
      "b__e b__e--a b__e-- b__e--undefined",
    );
  });

  it("reads a third argument as states, which 2.1.0 ignored", () => {
    expect(createBem("b")("e", "m", "s")).toBe("b__e b__e--m b__e--s");
  });
});
