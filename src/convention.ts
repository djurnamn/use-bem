import {
  applyCasing,
  checkNamespace,
  checkOptions,
  checkWrittenOption,
  readWrittenClass,
  resolveCasings,
  type NameCasing,
  type NameForm,
  type NamingConvention,
} from "use-naming";

/** How BEM cases each part of a name. */
export interface BemCasing {
  /** The block's casing. Defaults to `'kebab'`. */
  block?: NameCasing;
  /** An element's casing. Defaults to `'kebab'`. */
  element?: NameCasing;
  /** A modifier's casing. Defaults to `'kebab'`. */
  modifier?: NameCasing;
  /** A state's casing. Defaults to `'kebab'`. */
  state?: NameCasing;
}

/** How the BEM convention writes its classes. */
export interface BemOptions {
  /** Separator between block and element. Defaults to `'__'`. */
  elementSeparator?: string;
  /** Separator between base class and modifier. Defaults to `'--'`. */
  modifierSeparator?: string;
  /**
   * How a state is written. `'modifier'` (the default) writes it as a
   * modifier of its node, `button--disabled`; `'class'` writes a class of
   * its own, {@link statePrefix} and the state, `is-disabled`.
   */
  state?: "modifier" | "class";
  /**
   * What a state's class starts with under `state: 'class'`: the state
   * `open` is the class `is-open`. Defaults to `'is-'`. Under
   * `state: 'modifier'` it is not read.
   */
  statePrefix?: string;
  /**
   * The casing of each part of a name, each a case by name (`'kebab'`,
   * `'snake'`, `'camel'`, `'pascal'`, `'verbatim'`) or an object naming the
   * case with `acronyms` (for `'camel'` and `'pascal'`) or `letters` (for
   * `'kebab'` and `'snake'`). Every part defaults to `'kebab'`.
   */
  casing?: BemCasing;
  /**
   * A word put in front of every block before casing: `'djui'` makes the
   * component `Button` the block `djui-button`, or `DjuiButton` with
   * `casing: { block: 'pascal' }`. Under `casing: { block: 'verbatim' }` it
   * is joined to the block as it is, with nothing between.
   */
  namespace?: string;
}

export const defaultElementSeparator = "__";
export const defaultModifierSeparator = "--";

/**
 * Builds the BEM convention from its options: `block`, `block__element`,
 * `base--modifier`, and a state as a modifier or as a prefixed class of its
 * own.
 *
 * @throws When an option is not one BEM takes, a separator or
 *   `statePrefix` is not a word, `state` is neither form, `namespace` is
 *   not a word, or `casing` names a part or a case BEM does not have.
 *
 * @example
 * const convention = bemConvention({ namespace: 'djui' });
 * convention.part(convention.component('Tabs'), 'tabList'); // 'djui-tabs__tab-list'
 */
export function bemConvention(options?: BemOptions): NamingConvention {
  const checked = checkOptions(options, [
    "elementSeparator",
    "modifierSeparator",
    "state",
    "statePrefix",
    "casing",
    "namespace",
  ]);
  checkWrittenOption(checked.elementSeparator, "elementSeparator");
  checkWrittenOption(checked.modifierSeparator, "modifierSeparator");
  checkWrittenOption(checked.statePrefix, "statePrefix", true);
  return writtenBemConvention(checked);
}

/**
 * The convention with its separators taken as they are, which is how
 * `createBem` has always taken them.
 */
export function writtenBemConvention(options: BemOptions): NamingConvention {
  const elementSeparator = options.elementSeparator ?? defaultElementSeparator;
  const modifierSeparator =
    options.modifierSeparator ?? defaultModifierSeparator;
  const stateForm = options.state ?? "modifier";
  if (stateForm !== "modifier" && stateForm !== "class") {
    throw new Error(
      `'state' must be 'modifier' or 'class'; got ${JSON.stringify(stateForm)}`,
    );
  }
  const statePrefix = options.statePrefix ?? "is-";
  const { namespace } = options;
  checkNamespace(namespace);
  const casing = resolveCasings<keyof BemCasing>(options.casing, {
    block: "kebab",
    element: "kebab",
    modifier: "kebab",
    state: "kebab",
  });
  const separators = { part: elementSeparator, modifier: modifierSeparator };
  const written = (
    name: string,
    form: NameForm,
    part: keyof BemCasing,
  ): string => (form === "exact" ? name : applyCasing(name, casing[part]));

  return {
    component(name, form = "namespaced") {
      if (form !== "namespaced" || namespace === undefined) {
        return written(name, form, "block");
      }
      return casing.block.case === "verbatim"
        ? `${namespace}${name}`
        : applyCasing(`${namespace} ${name}`, casing.block);
    },
    part: (blockClass, element, form = "namespaced") =>
      `${blockClass}${elementSeparator}${written(element, form, "element")}`,
    modifier: (baseClass, modifier, form = "namespaced") =>
      `${baseClass}${modifierSeparator}${written(modifier, form, "modifier")}`,
    state: (baseClass, state, form = "namespaced") =>
      stateForm === "modifier"
        ? `${baseClass}${modifierSeparator}${written(state, form, "state")}`
        : `${statePrefix}${written(state, form, "state")}`,
    partName: (element, form = "namespaced") =>
      written(element, form, "element"),
    modifierName: (modifier, form = "namespaced") =>
      written(modifier, form, "modifier"),
    stateName: (state, form = "namespaced") => written(state, form, "state"),
    stateIncludesBase: stateForm === "modifier",
    separators,
    read: (className) =>
      stateForm === "class" &&
      statePrefix !== "" &&
      className.startsWith(statePrefix)
        ? { kind: "state" }
        : readWrittenClass(className, separators),
  };
}
