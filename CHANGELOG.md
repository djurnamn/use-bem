# Changelog

## [Unreleased]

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