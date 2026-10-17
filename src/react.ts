import { useMemo } from "react";

import { createBem } from "./index";
import type {
  BemConfig,
  BemConfiguration,
  BemFunction,
  BemModifier,
} from "./index";

export type { BemConfig, BemConfiguration, BemFunction, BemModifier };

/**
 * React hook that returns a memoized BEM class name generator. It is
 * SSR-safe.
 */
export const useBem = (
  block: string,
  configuration?: BemConfiguration,
): BemFunction => {
  const elementSeparator = configuration?.elementSeparator;
  const modifierSeparator = configuration?.modifierSeparator;

  return useMemo(
    () => createBem(block, { elementSeparator, modifierSeparator }),
    [block, elementSeparator, modifierSeparator],
  );
};
