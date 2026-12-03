// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createBemNaming } from "../src/index";
import { useBem } from "../src/react";

describe("useBem", () => {
  it("returns a working BEM function", () => {
    const { result } = renderHook(() => useBem("DjuiBadge"));

    expect(result.current()).toBe("DjuiBadge");
    expect(result.current("label", "large")).toBe(
      "DjuiBadge__label DjuiBadge__label--large",
    );
    expect(result.current(undefined, { solid: true, soft: false })).toBe(
      "DjuiBadge DjuiBadge--solid",
    );
  });

  it("accepts custom separators", () => {
    const { result } = renderHook(() =>
      useBem("block", { elementSeparator: "-", modifierSeparator: "_" }),
    );

    expect(result.current("element", "modifier")).toBe(
      "block-element block-element_modifier",
    );
  });

  it("returns a stable function across re-renders for the same inputs", () => {
    const { result, rerender } = renderHook(
      ({ block }) => useBem(block, { elementSeparator: "__" }),
      { initialProps: { block: "card" } },
    );
    const firstResult = result.current;

    rerender({ block: "card" });
    expect(result.current).toBe(firstResult);
  });

  it("returns a new function when the block changes", () => {
    const { result, rerender } = renderHook(({ block }) => useBem(block), {
      initialProps: { block: "card" },
    });
    const firstResult = result.current;

    rerender({ block: "badge" });
    expect(result.current).not.toBe(firstResult);
    expect(result.current()).toBe("badge");
  });
});

describe("useBem with a naming", () => {
  const naming = createBemNaming({
    namespace: "djui",
    casing: { block: "pascal" },
  });

  it("writes the block through the naming", () => {
    const { result } = renderHook(() => useBem("badge", naming));

    expect(result.current("iconLabel", "large")).toBe(
      "DjuiBadge__icon-label DjuiBadge__icon-label--large",
    );
  });

  it("returns a stable function across re-renders for the same naming", () => {
    const { result, rerender } = renderHook(() => useBem("badge", naming));
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
  });
});

describe("useBem as 2.1.0 took its configuration", () => {
  it.each([null, "x", 5, { createBem: undefined }])(
    "takes %j as no configuration",
    (configuration) => {
      const { result } = renderHook(() =>
        useBem("b", configuration as unknown as undefined),
      );

      expect(result.current("e", "m")).toBe("b__e b__e--m");
    },
  );
});
