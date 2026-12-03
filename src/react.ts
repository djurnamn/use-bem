import { useMemo } from "react";

import { createBem } from "./index";
import type {
  BemConfig,
  BemConfiguration,
  BemFunction,
  BemModifier,
  BemNaming,
} from "./index";

export type {
  BemConfig,
  BemConfiguration,
  BemFunction,
  BemModifier,
  BemNaming,
};

const isNaming = (
  configuration: BemConfiguration | BemNaming | null | undefined,
): configuration is BemNaming =>
  typeof configuration === "object" &&
  configuration !== null &&
  typeof (configuration as BemNaming).createBem === "function";

/**
 * React hook that returns a memoized BEM class name generator. It is
 * SSR-safe. The second argument is the separators, or a naming built once
 * with `createBemNaming`, whose casing and namespace the block is then
 * written with.
 */
export const useBem = (
  block: string,
  configuration?: BemConfiguration | BemNaming,
): BemFunction => {
  const naming = isNaming(configuration) ? configuration : undefined;
  const elementSeparator = isNaming(configuration)
    ? undefined
    : configuration?.elementSeparator;
  const modifierSeparator = isNaming(configuration)
    ? undefined
    : configuration?.modifierSeparator;

  return useMemo(
    () =>
      naming
        ? naming.createBem(block)
        : createBem(block, { elementSeparator, modifierSeparator }),
    [block, naming, elementSeparator, modifierSeparator],
  );
};
