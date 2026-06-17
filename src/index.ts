/**
 * The modifier argument: a single modifier name, an array of names, or a
 * record whose keys are applied when their value is truthy. The record value
 * type is `unknown` because only truthiness is read — an optional boolean
 * prop (`boolean | undefined`) or any other condition expression applies
 * directly, no `Boolean(...)` wrapping needed.
 */
export type BemModifier = string | string[] | Record<string, unknown>;

export type BemFunction = (
  element?: string,
  modifier?: BemModifier
) => string;

export interface BemConfig {
  elementSeparator?: string;
  modifierSeparator?: string;
}

export const defaultElementSeparator = '__';
export const defaultModifierSeparator = '--';

const validate = (
  value: string | undefined,
  type: 'block' | 'element' | 'modifier'
): void => {
  if (!value) {
    return;
  }

  if (/\s/.test(value)) {
    throw new Error(
      `BEM ${type} name "${value}" should not contain spaces.${
        type === 'modifier'
          ? ' To add multiple modifiers, pass an array of strings instead.'
          : ''
      }`
    );
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
    throw new Error(
      `BEM ${type} name "${value}" contains invalid characters. Only letters, digits, hyphens, and underscores are allowed.`
    );
  }
};

const resolveModifiers = (modifier: BemModifier): string[] => {
  if (typeof modifier === 'string') {
    validate(modifier, 'modifier');
    return [modifier];
  }

  if (Array.isArray(modifier)) {
    modifier.forEach((modifierName) => validate(modifierName, 'modifier'));
    return modifier;
  }

  return Object.entries(modifier)
    .filter(([, enabled]) => enabled)
    .map(([modifierName]) => {
      validate(modifierName, 'modifier');
      return modifierName;
    });
};

/**
 * Creates a BEM class name generator for the given block.
 *
 * Framework-agnostic: contains no framework code and can be used anywhere.
 */
export const createBem = (block: string, config?: BemConfig): BemFunction => {
  validate(block, 'block');

  const elementSeparator =
    config?.elementSeparator ?? defaultElementSeparator;
  const modifierSeparator =
    config?.modifierSeparator ?? defaultModifierSeparator;

  return (element?: string, modifier?: BemModifier): string => {
    validate(element, 'element');

    const baseClass = element
      ? `${block}${elementSeparator}${element}`
      : block;

    if (!modifier) {
      return baseClass;
    }

    const modifierClasses = resolveModifiers(modifier)
      .map((modifierName) => `${baseClass}${modifierSeparator}${modifierName}`)
      .join(' ');

    return modifierClasses ? `${baseClass} ${modifierClasses}` : baseClass;
  };
};

/**
 * Creates a `createBem` variant with app-wide separator configuration baked in.
 */
export const createBemFactory = (config?: BemConfig) => {
  return (block: string): BemFunction => createBem(block, config);
};
