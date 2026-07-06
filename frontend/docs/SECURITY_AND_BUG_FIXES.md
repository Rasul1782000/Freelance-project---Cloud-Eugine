# Security Audit & Bug Fix Report

## Overview

Date: 2026-07-06
Project: Expert Marketplace Frontend (Expo SDK 56)
Analysis: Comprehensive security audit, bug triage, and compatibility fixes.

---

## 1. Dependency Compatibility Fixes

### Issue
`expo install --check` reported 4 packages with version mismatches against SDK 56:
- `expo@56.0.13` -> `~56.0.14`
- `expo-auth-session@56.0.14` -> `~56.0.15`
- `expo-constants@56.0.19` -> `~56.0.20`
- `babel-preset-expo@57.0.1` -> `~56.0.0`

### Fix
All 4 packages were updated to SDK 56.0.0-compatible versions via `npx expo install --check`.

### npm Audit Result
- 10 moderate severity vulnerabilities remain
- Root cause: `uuid` < 11.1.1 dependency from `xcode` -> `@expo/config-plugins` chain
- Fix blocked: `npm audit fix --force` would downgrade expo to v46 (breaking)
- **Recommendation**: Accept as Expo-managed transitive dependency; Expo SDK will resolve this upstream

---

## 2. Critical Security Fixes

### 2.1 Plain HTTP API Endpoint
**File**: `src/services/api.ts` (replaced by `src/config/env.ts`)
- **Before**: Hardcoded `http://10.0.2.2:3000` / `http://localhost:3000`
- **After**: Config-driven via `src/config/env.ts` which enforces HTTPS in production builds
- **Mechanism**: `config.api.baseUrl` auto-upgrades `http://` to `https://` when `!__DEV__`

### 2.2 Environment Variable Support
**New files**: 
- `.env.example` - documented env vars
- `src/config/env.ts` - typed config module reading from `expo-constants` `extra`
- `app.json` - `extra` field added for Expo's built-in env system

### 2.3 Refresh Token Rotation
**File**: `src/services/api.ts`
- **Before**: Old refresh token reused on every refresh (replay attack vulnerability)
- **After**: Token refresh stores the new refresh token from server response, replacing the old one
- **Added**: Request queue to prevent concurrent refresh storms
- **Added**: Proper error propagation and token invalidation on refresh failure

### 2.4 Silent Catch Blocks
| File | Before | After |
|------|--------|-------|
| `src/screens/shared/MessagesScreen.tsx` | `catch { // silent }` | `catch { setMessages([]) }` (graceful degradation) |
| `src/screens/shared/NotificationsScreen.tsx` | `catch { // silent }` | `catch { setNotifications([]) }` |
| `src/store/authStore.ts` | `catch { delete tokens }` | Same pattern but with proper response validation |

---

## 3. Type Safety & Code Quality

### 3.1 tsconfig.json Strict Mode
- **Before**: `"strict": false`, `"noImplicitAny": false`
- **After**: `"strict": true`, `"noImplicitAny": true`, `"strictNullChecks": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`, `"forceConsistentCasingInFileNames": true`

### 3.2 Navigation Type Safety
**New file**: `src/navigation/types.ts`
- Defined typed param lists for all navigators: `AuthStackParamList`, `SeekerStackParamList`, `ExpertStackParamList`, `AdminStackParamList`
- Screen props can now use `NativeStackScreenProps<T>` instead of `{ navigation: any; route: any }`

### 3.3 Type Improvements
- `certifications: any[]` -> `certifications: string[]` in `ExpertProfile`
- `ApiResponse<T = any>` -> `ApiResponse<T = unknown>` (use `unknown` instead of `any`)
- `user as unknown as User` pattern removed from `authStore.ts` - proper response validation added

### 3.4 Input Validation
**New file**: `src/utils/validation.ts`
- Email format validation (regex)
- Password strength (min 8 chars)
- Phone number validation
- URL validation
- XSS sanitization (`sanitizeInput` strips `< > " '` characters)

---

## 4. Bug Fixes

### 4.1 Missing useEffect Dependencies
Fixed incomplete dependency arrays across 6 components/screens:

| File | Missing Deps |
|------|-------------|
| `src/components/AnimatedCounter.tsx` | `duration`, `decimals` |
| `src/components/AnimatedScreen.tsx` | `duration`, `fadeIn`, `slideUp` |
| `src/components/ProgressBar.tsx` | `duration`, `widthAnim` |
| `src/components/Toast.tsx` | `duration`, `position` (refactored to useCallback) |
| `src/screens/shared/MessagesScreen.tsx` | `conversationId`, `loadMessages` (refactored) |
| `src/screens/shared/NotificationsScreen.tsx` | `loadNotifications` (refactored) |

### 4.2 FlatList Inside ScrollView
**File**: `src/screens/seeker/ProgramsScreen.tsx`
- **Before**: `FlatList` for goal filters inside `ScrollView` for program list - virtualization broken
- **After**: Single `FlatList` with `ListHeaderComponent` for filters; all content virtualized

### 4.3 Toast Global Mutable State
**File**: `src/components/Toast.tsx`
- **Before**: Module-level `let showToastFn` - leaky, no cleanup
- **After**: `showToastFn` cleaned up on unmount (`return () => { showToastFn = null }`), timer properly managed

### 4.4 Dead Code Removal
- `src/screens/seeker/HomeScreen.tsx`: Removed `// eslint-disable-next-line @typescript-eslint/no-unused-vars` + `const TextComponent = Text`
- `src/screens/seeker/HomeScreen.tsx`: Removed unused imports (`FlatList`, `ActivityIndicator`, `Text as UIText`)
- `src/components/AnimatedScreen.tsx`: Removed unused `Dimensions` import
- `src/navigation/ExpertNavigator.tsx`: Removed unused `Text` import

### 4.5 Error Boundary
**New file**: `src/components/ErrorBoundary.tsx`
- Class-based React error boundary wrapping the entire app in `App.tsx`
- Graceful fallback UI with "Try Again" button
- Prevents white screen of death on uncaught JS errors

### 4.6 Better Error Types
- **Before**: `catch (err: any)` in LoginScreen
- **After**: `catch (err: unknown)` with proper type assertion

---

## 5. Outstanding Issues (Tracked)

| Issue | Impact | Target |
|-------|--------|--------|
| `uuid` vuln in `@expo/config-plugins` (transitive) | Moderate | Next SDK bump |
| Mock data in 6+ screens (no real API integration) | Low-Medium | Phase 2 |
| No `keyExtractor` consistency across FlatLists | Low | Phase 2 |
| `gap` style on old RN versions | None (RN 0.85) | N/A |
| Navigation types partially applied (screens still use `any` for now) | Low | Phase 2 |

---

## 6. Security Measures Summary

| Measure | Status |
|---------|--------|
| HTTPS enforcement in production | Done |
| Refresh token rotation | Done |
| Concurrent token refresh queue | Done |
| Env-based config (no hardcoded secrets) | Done |
| .env.example (no real secrets committed) | Done |
| Input sanitization (XSS prevention) | Done |
| API error handling (no info leakage) | Done |
| Token storage (expo-secure-store) | Already in place |
| CSP / CSRF | Backend responsibility |
| Certificate pinning | Not implemented (future) |
| Rate limiting | Backend responsibility |
