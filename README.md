# use-bem

Framework-agnostic BEM class name generation, with an optional React hook.

The core is one small pure function. You give it a block and it builds the `block__element--modifier` strings for you, so you're not hand-writing the same class names or wiring up conditional logic for every modifier. It runs the same in React, Vue, Svelte, or plain JavaScript, and the output is identical everywhere. It is built on [use-naming](https://github.com/djurnamn/use-naming), as its SUIT CSS counterpart [use-suit](https://github.com/djurnamn/use-suit) is.

## Installation

```bash
npm install use-bem
# or
pnpm add use-bem
# or
yarn add use-bem
```

React is an optional peer dependency. It's only needed if you import `use-bem/react`.

## Core usage

```ts
import { createBem } from 'use-bem';

const bem = createBem('badge');

bem();                                  // -> "badge"
bem('label');                           // -> "badge__label"
bem('label', 'large');                  // -> "badge__label badge__label--large"
bem('label', ['large', 'primary']);     // -> "badge__label badge__label--large badge__label--primary"
bem(undefined, { solid: true, soft: false }); // -> "badge badge--solid"
```

Modifier output always includes the base class, so the result drops straight into a `class` attribute as-is.

`createBem` writes every name exactly as you give it.

## States

A third argument takes states, in the same forms as modifiers. BEM writes a state as a modifier, so by default the two come out alike:

```ts
bem('label', 'large', { busy: true }); // -> "badge__label badge__label--large badge__label--busy"
```

Keeping them apart in the call pays off when states are written as classes of their own; see [Casing, a namespace and states](#casing-a-namespace-and-states).

## Selectors

`selector()` takes the same arguments and returns a selector for `querySelector`, `closest` and `matches`:

```ts
bem.selector();                 // -> ".badge"
bem.selector('label');          // -> ".badge__label"
bem.selector('label', 'large'); // -> ".badge__label--large"

badge.querySelector(bem.selector('label'));
```

## Framework examples

### React

```tsx
import { useBem } from 'use-bem/react';

const Badge = ({ solid }: { solid?: boolean }) => {
  const bem = useBem('badge');

  return (
    <span className={bem(undefined, { solid })}>
      <span className={bem('label')}>New</span>
    </span>
  );
};
```

`useBem` is `createBem` wrapped in `useMemo`, so the generated function is stable across re-renders. It calls `useMemo` unconditionally and is SSR-safe (Next.js, Remix, and so on).

### Vue

```vue
<script setup lang="ts">
import { createBem } from 'use-bem';

defineProps<{ solid?: boolean }>();

const bem = createBem('badge');
</script>

<template>
  <span :class="bem(undefined, { solid })">
    <span :class="bem('label')">New</span>
  </span>
</template>
```

### Svelte

```svelte
<script lang="ts">
  import { createBem } from 'use-bem';

  export let solid = false;

  const bem = createBem('badge');
</script>

<span class={bem(undefined, { solid })}>
  <span class={bem('label')}>New</span>
</span>
```

Outside React there's no wrapper to reach for. `createBem` runs once in component setup and the returned function is just string concatenation.

## Custom separators

Pass a configuration object as the second argument:

```ts
const bem = createBem('block', {
  elementSeparator: '-',  // default: '__'
  modifierSeparator: '_', // default: '--'
});

bem('element', 'modifier'); // -> "block-element block-element_modifier"
```

For app-wide separators, create a preconfigured factory once and import it everywhere:

```ts
// utilities/bem.ts
import { createBemFactory } from 'use-bem';

export const createBem = createBemFactory({
  elementSeparator: '-',
  modifierSeparator: '_',
});

// Component file
import { createBem } from './utilities/bem';

const bem = createBem('block');
```

The React hook takes the same configuration: `useBem('block', { elementSeparator: '-' })`.

## Casing, a namespace and states

`createBemNaming` configures the whole convention once. The `createBem` it returns takes names as your components call them and writes them in the convention's casing, the block with its namespace:

```ts
// utilities/bem.ts
import { createBemNaming } from 'use-bem';

export const naming = createBemNaming({
  namespace: 'djui',
  casing: { block: 'pascal' },
});
export const createBem = naming.createBem;

// Component file
const bem = createBem('tabs');

bem();                       // -> "DjuiTabs"
bem('tabList', 'extraWide'); // -> "DjuiTabs__tab-list DjuiTabs__tab-list--extra-wide"
```

| Option | Default | What it does |
| --- | --- | --- |
| `elementSeparator` | `'__'` | Joins a block and an element |
| `modifierSeparator` | `'--'` | Joins a base class and a modifier |
| `namespace` | none | A word put in front of every block before casing. Under `casing: { block: 'verbatim' }` it is joined as it is, with nothing between: `djui` and `Tabs` make `djuiTabs` |
| `casing` | `'kebab'` for each | The casing of `block`, `element`, `modifier` and `state` |
| `state` | `'modifier'` | `'modifier'` writes a state as `base--state`; `'class'` writes a class of its own |
| `statePrefix` | `'is-'` | What a state's class starts with under `state: 'class'` |

Each casing is `'kebab'`, `'snake'`, `'camel'`, `'pascal'` or `'verbatim'`, or an object such as `{ case: 'pascal', acronyms: 'upper' }`.

With `state: 'class'`, a state is a class shared by every node in that state:

```ts
const { createBem } = createBemNaming({ state: 'class' });
const bem = createBem('tabs');

bem('tab', 'solid', { selected: true });       // -> "tabs__tab tabs__tab--solid is-selected"
bem.selector('tab', undefined, 'selected');    // -> ".tabs__tab.is-selected"
```

The hook takes the naming as its second argument: `useBem('tabs', naming)`.

`naming.convention` writes one class at a time, for the places that need a single class and not a class list:

```ts
element.classList.toggle(naming.convention.modifier(bem('tab'), 'selected'));
```

## Naming tokens in CSS

`use-bem/postcss` is a PostCSS plugin that writes naming tokens in a compiled stylesheet as BEM classes, with the options `createBemNaming` takes:

```ts
import postcss from 'postcss';
import { bemNamingTokens } from 'use-bem/postcss';

postcss([bemNamingTokens({ namespace: 'djui', casing: { block: 'pascal' } })]);
```

```css
/* in */
.DjuiTabs:--part(tabList):--modifier(solid) {}
.DjuiTabs:not(:--modifier(bare)) :--part(tab) {}

/* out */
.DjuiTabs__tab-list--solid {}
.DjuiTabs:not(.DjuiTabs--bare) .DjuiTabs__tab {}
```

A token is written from the class before it, so run the plugin after Sass. The rules are in [use-naming](https://github.com/djurnamn/use-naming). `postcss` is an optional peer dependency, needed only for this entry.

## Validation

Block, element, modifier, and state names may only contain letters, digits, hyphens, and underscores. Invalid names throw:

```ts
createBem('my block');         // Error: should not contain spaces
bem('label', 'large primary'); // Error: pass an array of strings instead
```

Disabled keys in a boolean record (`{ foo: false }`) aren't validated, since they never reach the output.

## API

### `createBem`

```ts
createBem(block: string, configuration?: BemConfiguration): BemFunction
```

Creates a class name generator for a BEM block. Validates the block name immediately.

### `BemFunction`

```ts
type BemFunction = {
  (element?: string, modifier?: BemModifier, state?: BemModifier): string;
  selector(element?: string, modifier?: BemModifier, state?: BemModifier): string;
};

type BemModifier = string | string[] | Record<string, unknown>;
```

- Call with no arguments for the block class.
- `element` is the BEM element name; `undefined` targets the block itself.
- `state` takes the same forms as `modifier`, and is written after it.
- `selector` returns the same node as a selector.
- `modifier` is a single name, an array of names, or a record whose keys are applied when their value is truthy. The record value type is `unknown` because only truthiness is read, so an optional boolean (`boolean | undefined`) or any condition expression works directly, with no `Boolean(...)` wrapping.

### `BemConfiguration`

```ts
interface BemConfiguration {
  elementSeparator?: string;  // default: '__'
  modifierSeparator?: string; // default: '--'
}
```

`BemConfig` is the older name for the same type. It still works but is deprecated, and will be removed in 3.0.0.

### `createBemFactory`

```ts
createBemFactory(configuration?: BemConfiguration): (block: string) => BemFunction
```

Returns a `createBem` variant with the given separators baked in.

### `createBemNaming`

```ts
createBemNaming(options?: BemOptions): {
  convention: NamingConvention;
  createBem(block: string): BemFunction;
}
```

Configures separators, casing, a namespace and the state form once. Throws on an option it does not have and on one that holds a value it does not take: the separators, `statePrefix` and `namespace` are words of letters, digits, hyphens and underscores. `createBem(block, configuration)` takes its separators as they are given, as it always has.

### `bemConvention`

```ts
bemConvention(options?: BemOptions): NamingConvention
```

The convention on its own, for a build tool that has to write the same classes as the page. `NamingConvention` is described in [use-naming](https://github.com/djurnamn/use-naming), which also exports its type and the casing types.

### `useBem` (from `use-bem/react`)

```ts
useBem(block: string, configuration?: BemConfiguration | BemNaming): BemFunction
```

Memoized React hook over `createBem`. Requires React 16.8 or newer.

## Migrating from 1.x to 2.0

2.0 makes the core framework-agnostic. The pure `createBem` function is now the main entry, and the React hook moved to a subpath.

| 1.x | 2.0 |
| --- | --- |
| `import useBem from 'use-bem'` | `import { useBem } from 'use-bem/react'` |
| `import { createBemHook } from 'use-bem'`; `createBemHook(config)` returns a hook | `import { createBemFactory } from 'use-bem'`; returns a `createBem` variant, or pass the configuration directly: `createBem(block, configuration)` / `useBem(block, configuration)` |
| `useBem(block)` | unchanged (after updating the import) |

Generated class names are identical between 1.x and 2.0, so no CSS changes are needed.

```diff
- import useBem from 'use-bem';
+ import { useBem } from 'use-bem/react';
```

If you used `createBemHook` for custom separators:

```diff
- import { createBemHook } from 'use-bem';
- const useBem = createBemHook({ elementSeparator: '-' });
  // in the component:
- const bem = useBem('block');
+ import { useBem } from 'use-bem/react';
  // in the component:
+ const bem = useBem('block', { elementSeparator: '-' });
```

## License

MIT © Björn Djurnamn
