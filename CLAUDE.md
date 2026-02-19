# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Group-Up is a React Native mobile app built with Expo SDK 54 and Expo Router v6 (file-based routing). It targets iOS, Android, and web.

## Commands

- `npx expo start` — Start the dev server
- `npx expo start --ios` / `--android` / `--web` — Start for a specific platform
- `npm run lint` — Run ESLint (`expo lint`)
- `npx tsc --noEmit` — Type-check without emitting

## Architecture

- **Routing**: Expo Router with file-based routing. All screens live in `app/`. The root layout (`app/_layout.tsx`) uses a `Stack` navigator.
- **Path aliases**: `@/*` maps to the project root (configured in `tsconfig.json`).
- **New Architecture**: React Native New Architecture is enabled (`newArchEnabled: true`).
- **React Compiler**: Experimental React Compiler is enabled (`reactCompiler: true` in app.json).
- **Typed Routes**: Enabled via `experiments.typedRoutes` in app.json.
- **TypeScript**: Strict mode enabled, extends `expo/tsconfig.base`.
- **ESLint**: Flat config format using `eslint-config-expo`.

## Key Dependencies

- `react-native-reanimated` for animations
- `react-native-gesture-handler` for gestures
- `react-native-screens` and `react-native-safe-area-context` for navigation
- `expo-image` for optimized image loading
