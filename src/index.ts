import {
  createClassNamer,
  type ClassNamerLabels,
  type NamingConvention,
} from "use-naming";

import {
  bemConvention,
  writtenBemConvention,
  type BemOptions,
} from "./convention";

export {
  bemConvention,
  defaultElementSeparator,
  defaultModifierSeparator,
  type BemCasing,
  type BemOptions,
} from "./convention";

/**
 * The modifier and state arguments: a single name, an array of names, or a
 * record whose keys are applied when their value is truthy. The record value
 * type is `unknown` because only truthiness is read - an optional boolean
 * prop (`boolean | undefined`) or any other condition expression applies
 * directly, no `Boolean(...)` wrapping needed.
 */
export type BemModifier = string | string[] | Record<string, unknown>;

/**
 * A block's class name generator. Called, it returns the class list of the
 * block or of one of its elements, with the modifiers and states asked for.
 */
export interface BemFunction {
  (element?: string, modifier?: BemModifier, state?: BemModifier): string;
  /**
   * The selector of the same node, for `querySelector`, `closest` and
   * `matches`: `.block__element`, or the modifier classes when any are
   * asked for.
   */
  selector(
    element?: string,
    modifier?: BemModifier,
    state?: BemModifier,
  ): string;
}

export interface BemConfiguration {
  elementSeparator?: string;
  modifierSeparator?: string;
}

/**
 * @deprecated Use `BemConfiguration` instead. `BemConfig` is kept as an alias
 * until 3.0.0, which removes it.
 */
export type BemConfig = BemConfiguration;

/** A BEM convention configured once, and the generators that write with it. */
export interface BemNaming {
  /** The convention, for writing a single class or a single name. */
  readonly convention: NamingConvention;
  /**
   * Creates the class name generator of a block. Every name is written in
   * the convention's casing, the block with its namespace.
   */
  createBem(block: string): BemFunction;
}

const labels: ClassNamerLabels = {
  convention: "BEM",
  component: "block",
  part: "element",
};

const defaultConvention = bemConvention();

/**
 * Creates a BEM class name generator for the given block. The block and
 * every name passed to the generator are written exactly as given.
 *
 * Framework-agnostic: contains no framework code and can be used anywhere.
 */
export const createBem = (
  block: string,
  configuration?: BemConfiguration,
): BemFunction => {
  const elementSeparator = configuration?.elementSeparator;
  const modifierSeparator = configuration?.modifierSeparator;
  const convention =
    elementSeparator === undefined && modifierSeparator === undefined
      ? defaultConvention
      : writtenBemConvention({ elementSeparator, modifierSeparator });

  return createClassNamer(convention, block, { form: "exact", labels });
};

/**
 * Creates a `createBem` variant with app-wide separator configuration baked in.
 */
export const createBemFactory = (configuration?: BemConfiguration) => {
  return (block: string): BemFunction => createBem(block, configuration);
};

/**
 * Configures BEM once, with casing, a namespace and a state form beside the
 * separators, and returns a `createBem` that writes every name through it:
 * a name is given as the component calls it and comes out as its class.
 *
 * @throws When an option holds a value it does not take.
 *
 * @example
 * const { createBem } = createBemNaming({
 *   namespace: 'djui',
 *   casing: { block: 'pascal' },
 * });
 * const bem = createBem('tabs');
 * bem('tabList', 'solid'); // 'DjuiTabs__tab-list DjuiTabs__tab-list--solid'
 */
export const createBemNaming = (options?: BemOptions): BemNaming => {
  const convention = bemConvention(options);
  return {
    convention,
    createBem: (block) =>
      createClassNamer(convention, block, { form: "namespaced", labels }),
  };
};
