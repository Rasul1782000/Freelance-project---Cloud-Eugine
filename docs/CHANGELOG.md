# Changelog

All notable changes are documented here.

## 2026-07-06

### Fixed — Navigation dead ends & unregistered screens

- **`src/navigation/SeekerNavigator.tsx`**
  - Registered `SearchScreen` and `ExpertDetailScreen` in both `HomeStack` and `ProgramsStack`
  - Search → Expert Detail flow now works end-to-end
- **`src/navigation/ExpertNavigator.tsx`**
  - Registered `ProgramBuilderScreen` in `DashboardStack` — "New Program" button now navigates to the Program Builder
- **`src/navigation/types.ts`**
  - Removed `Search` from `SeekerTabParamList` (no Search tab exists)
  - Added `ProgramsStackParamList` for the Programs tab stack
  - Added missing screen names to `SeekerStackParamList` and `ExpertStackParamList`

### Fixed — Unwired buttons across screens

- **`src/screens/seeker/HomeScreen.tsx`**
  - "View All" (Explore Training) → navigates to `Search` screen (registered in HomeStack)
  - Category chips → navigate to `Search`
  - "See All" (Top Trainers) → navigates to `Search` instead of non-existent `Trainers`
- **`src/screens/expert/ExpertDashboardScreen.tsx`**
  - "Add Session" button → navigates to `Availability` to schedule
  - Session cards (confirmed) → navigates to `Availability`
  - Client cards → navigates to `Messages`
- **`src/screens/seeker/TrainerProfileScreen.tsx`**
  - "View All" programs → navigates to `Programs` tab
  - "Book Session" → now passes correct params `{ expertId, expertName, type, price }` matching `BookingScreen` expectations
- **`src/screens/expert/ProgramBuilderScreen.tsx`**
  - "Preview" button → now calls `navigation.goBack()`

### Fixed — Admin dashboard Logout button

- **`src/screens/admin/AdminDashboardScreen.tsx`**
  - Added red "Logout" button in the header area with confirmation dialog
  - Added `useAuthStore` import and `handleLogout` handler
  - Logout clears tokens and returns to login screen via `RootNavigator` auth routing

### Fixed — Invalid Feather icon name

- **`src/components/Icon.tsx`**, **`src/utils/icons.tsx`**
  - Changed `Wallet: "wallet"` to `Wallet: "credit-card"` — `"wallet"` is not a valid Feather icon name

### Fixed — Missing `/experts` API routes (404 on Earnings page)

- **`backend/src/routes.ts`**
  - Added `import expertsRoutes` and `router.use("/experts", expertsRoutes)`
  - The `/experts` routes module existed but was never mounted, causing 404 on all expert API calls (e.g. `GET /experts/me/earnings`)

## 2026-07-05

### Fixed — Android bundling & runtime crashes

- **`src/shared/ui/primitives/Text.tsx` — Duplicate `Text` declaration**
  The module imported `Text` from `react-native` and also declared `export const Text`,
  causing a Babel `Duplicate declaration "Text"` error that failed the Android bundle.
  Aliased the React Native import to `RNText` and used it for the internal type
  references and JSX render. The exported component keeps the name `Text`.
  Also cleaned up the TypeScript errors this exposed:
  - Removed the unused `useTheme` import.
  - `maxLines` / `ellipsizeMode` are now passed as the `numberOfLines` / `ellipsizeMode`
    **props** on the element instead of being written into the style object
    (previously invalid: `s.maxLines`, and `ellipsizeMode` clobbered `textAlign`).
  - Guarded the `scale.textTransform` access for scale variants that don't define it.
  - Switched the deprecated `React.ElementRef` to `React.ComponentRef`.

- **`src/shared/ui/primitives/Box.tsx` — Unresolved theme import**
  Import used `'../../theme'`, which resolves to the non-existent `src/shared/theme`.
  Changed it to the `@theme` alias (→ `src/theme`), matching the other primitives.

- **`src/theme/index.ts` — "Cannot read property 'colors' of undefined" crash**
  `SeekerNavigator.tsx` did `import { theme } from "@theme"`, but the theme barrel did
  not re-export the static `theme` token object, so `theme` was `undefined` and
  `const colors = theme.colors` threw at module load.
  Added `theme` to the re-exports: `export { createTheme, theme } from './tokens'`.

### Changed — Login screen layout & alignment

- **`src/shared/ui/forms/Button.tsx`**
  - Non-string children (icons / custom rows) are no longer wrapped in
    `<Animated.Text numberOfLines={1}>`. Wrapping `View`s inside a `Text` is invalid in
    React Native and broke the social login buttons. Now only string/number children are
    wrapped in `Text`; element children render directly.
  - `fullWidth` now also stretches the outer `Animated.View` wrapper
    (`width: '100%'`, `alignSelf: 'stretch'`), so full-width buttons fill their container
    reliably (including inside rows). Non-full-width buttons inherit the parent's alignment.

- **`src/screens/auth/LoginScreen.tsx`**
  - Replaced invalid color tokens with explicit styles: the accent underline bar
    (`bg="accent"`) and the divider lines (`bg="border.light"`) could not be resolved by
    `Box`'s color lookup and rendered with an invalid color. Now use
    `style={{ backgroundColor: colors.accent }}` / `colors.border.medium`.
  - Social buttons are each wrapped in `<Box flex={1}>` so they render as equal-width
    halves, with icon + label centered (`justify="center"`).
  - Content constrained to `maxW={440}` and centered (`alignSelf="center"`) so it does not
    stretch edge-to-edge on tablets.
  - Vertical centering moved to the `ScrollView` content container
    (`flexGrow: 1, justifyContent: 'center'`) instead of `flex={1}` on the inner box, so
    content centers when it fits and scrolls when it doesn't (e.g. keyboard open on short
    screens).
  - Center-aligned the "Welcome Back" heading and gave the accent bar visible height.
  - Spacing tweaks: pushed the "or continue with" divider down (`mt={3}`) and increased the
    gap between the social buttons (`gap={3}` → `gap={4}`).
