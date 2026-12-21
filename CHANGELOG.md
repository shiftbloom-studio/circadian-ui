# Changelog

## 0.4.1

### Patch Changes

- Fix the Next.js App Router build: importing `CircadianProvider` or `CircadianScript` in a server component such as `app/layout.tsx` failed with "createContext is not a function". The package entry now starts with `"use client"`.
- Fix the build so that the type declarations for `/server` are always part of the package.
- d07bce6: Fix an endless re-render when `<CircadianProvider>` is used without a `config` prop.
- 54cb0d7: The default destructive (red) button now reaches a 4.5:1 contrast ratio in every phase. The default red is 1 to 2 points darker, and `ensureContrast` no longer gives up when text is already pure white or black: it moves the accent or destructive fill, or switches the text on page surfaces to the other end of the scale.

  Custom palettes can look slightly different after this update: an `accent` or `destructive` color that is too close to its pure white or black text now comes back a little darker or lighter. Set `accessibility.enforceContrast` to `false` to keep your colors as they are.

## 0.4.0

### Minor Changes

- 7b44838: Require Node.js 26 or newer (`engines.node` is now `>=26`).

### Patch Changes

- fce7b58: Relicensed under the MIT License (was AGPL-3.0-or-later).

## 0.3.0

### Minor Changes

- d6360b0: Relicense under AGPL-3.0-or-later. Versions up to and including 0.2.2 remain available under the Apache License 2.0.

## 0.2.2

### Patch Changes

- c3c9696: Switch the package license from MIT to Apache-2.0.

## 0.2.1

### Patch Changes

- f0055aa: Refresh the build and CI toolchain to the latest stable releases and add the minimal TypeScript 6 migration settings required for tests and declaration builds.

## 0.2.0

### Minor Changes

- 74cbac9: Initial release of Circadian UI core, React provider, Tailwind helpers, and Next.js SSR script.

This project uses [Changesets](https://github.com/changesets/changesets).
