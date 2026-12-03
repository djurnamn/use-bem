# Changelog

## [Unreleased]

## [2.2.0] - 2026-12-03

The class spelling now comes from the new `use-naming` package, which `use-bem` depends on and shares its version with. `createBem`, `createBemFactory` and `useBem` return the same classes as in 2.1.0 for the same block, element, modifier and separators.

### Added
- A third `state` argument on the generator, in the same forms as a modifier: `bem('tab', 'solid', { selected: true })`.
- `selector()` on the generator, for `querySelector`, `closest` and `matches`: `bem.selector('tab')` is `.block__tab`.
- `createBemNaming(options)`, which configures casing, a namespace and the state form beside the separators once, and returns a `createBem` that writes every name through them.
- `bemConvention(options)`, the convention itself, for build tools that write the same classes.
- `useBem` takes a naming from `createBemNaming` as its second argument.
- `bemNamingTokens(options)` at `use-bem/postcss`, a PostCSS plugin that writes the naming tokens `:--part()`, `:--modifier()` and `:--state()` in compiled CSS as BEM classes. `postcss` is an optional peer dependency.
- `BemNaming`, `BemOptions` and `BemCasing` types.

### Changed
- The generator reads a third argument, which 2.1.0 ignored. A call that passed one by accident now gets state classes: `['a', 'b'].map(bem)` hands the index and the array to `bem`, so write `.map((element) => bem(element))`.
- `BemFunction` is now a function with a `selector` method. Calling it is unchanged; a function of your own typed as `BemFunction`, such as a test double, needs the method too.
- The build targets ES2019, up from ES2017.

## [2.1.0] - 2026-10-17

### Added
- `BemConfiguration` type, the new name for the separator options accepted by `createBem`, `createBemFactory` and `useBem`. It is exported from both `use-bem` and `use-bem/react`.

### Deprecated
- `BemConfig` is now a deprecated alias of `BemConfiguration`. It keeps working and will be removed in the next major version; switch to `BemConfiguration` when convenient.

## [2.0.0] - 2026-06-12

### Breaking
- The main entry is now framework-agnostic: `use-bem` exports the pure `createBem(block, config?)` function and pulls in zero React code.
- The default export (the `useBem` hook) was removed from the main entry. Import it from the new subpath instead: `import { useBem } from 'use-bem/react'`.
- `createBemHook(config)` was removed. Pass config at the call site (`createBem(block, config)` / `useBem(block, config)`), or use `createBemFactory(config)` for app-wide separators.
- React is now an optional peer dependency, only required by `use-bem/react`.

### Added
- `createBem(block, config?)` - pure, framework-agnostic class name generator; works in React, Vue, Svelte, and plain JavaScript.
- `createBemFactory(config?)` - preconfigured `createBem` variant for app-wide separator settings.
- `useBem(block, config?)` hook at `use-bem/react`, now accepting per-call separator config.
- `BemModifier` exported type. Its record form is `Record<string, unknown>` - keys are applied by truthiness, so an optional boolean (`boolean | undefined`) or any condition expression works directly without `Boolean(...)` wrapping.
- Dual ESM/CommonJS build with a per-entry `exports` map and per-entry type declarations.
- Unit tests covering all modifier forms, custom separators, validation errors, and the React hook.

### Changed
- `useBem` now calls `useMemo` unconditionally (it is SSR-safe), removing the conditional hook call and the client-side environment detection.
- Generated class names are unchanged from 1.x - no CSS migration needed.

## [1.1.1] - 2025-03-09

### Fixed
- Updated dist files with latest TypeScript definitions

## [1.1.0] - 2025-03-09

### Added
- Support for boolean object modifiers (`bem('element', { mod1: true, mod2: false })`)
- Automatic client-side detection for memoization
- Custom separator configuration via `createBemHook`
- Exported `BemFunction` type for better TypeScript support

### Fixed
- Server-side rendering compatibility with Next.js by removing client-only hooks
- Improved TypeScript configuration with ES2017 support

## [1.0.0] - 2024-07-13

### Added
- Initial release
- Basic BEM class name generation
- Support for elements and modifiers
- TypeScript support 