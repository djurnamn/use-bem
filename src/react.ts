import { useMemo } from 'react';

import { createBem } from './index';
import type { BemConfig, BemFunction, BemModifier } from './index';

export type { BemConfig, BemFunction, BemModifier };

/**
 * React hook that returns a memoized BEM class name generator.
 *
 * `useMemo` is called unconditionally; it is a no-op on the server, so the
 * hook is SSR-safe without any environment detection.
 */
export const useBem = (block: string, config?: BemConfig): BemFunction => {
  const elementSeparator = config?.elementSeparator;
  const modifierSeparator = config?.modifierSeparator;

  return useMemo(
    () => createBem(block, { elementSeparator, modifierSeparator }),
    [block, elementSeparator, modifierSeparator]
  );
};
