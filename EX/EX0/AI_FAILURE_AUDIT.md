# AI Failure Audit — EX0 (EX 0.1, EX 0.2 & Sprint 1)

## 1. Audit Summary

- **Scope:** Independent React 19 + Vite + TypeScript strict project in `EX/EX0` (`#JusticeForHimassTanVuu` Social Evidence Feed).
- **Detected AI Code Failures:** **0**
- **Integrity Note:** Legacy bugs listed in the Lab 6 slides (e.g., `ReactDOM.render`, `useEffect([user, username])`, Firebase v8 namespaced SDK, Node `form-data`, `postDat`, missing `key`, clickable `<div>`) are **not** counted as AI failures because they were pre-existing assignment anti-patterns rather than errors introduced by AI during implementation. No defects were fabricated or intentionally injected.

---

## 2. Compliance Checklist Audit

| Check Area | Target Requirement | Audited Files | Status |
| --- | --- | --- | --- |
| React 19 Mount (`createRoot`) | Use `createRoot` from `react-dom/client`; zero `ReactDOM.render` | `src/main.tsx` | **PASS** |
| Keystroke Auth Loop | Subscribe `onAuthStateChanged` once in `useEffect(..., [])` with `unsubscribe()` cleanup | `src/hooks/useAuth.ts` | **PASS** |
| Firebase Modular SDK | Use tree-shakeable `firebase/app` & `firebase/auth` (v10+); read from `VITE_*` env vars only | `src/lib/firebase.ts`, `src/hooks/useAuth.ts`, `.env.example` | **PASS** |
| Native Browser `FormData` | Use browser `new FormData()`; zero Node `form-data` dependency or manual multipart headers | `src/components/EvidenceUploadForm.tsx`, `package.json` | **PASS** |
| Stable List Keys | Provide stable `key={post._id}` and `key={story._id}`; zero `console.log` in JSX | `src/components/PostStream.tsx`, `src/components/StoriesStrip.tsx` | **PASS** |
| WCAG 2.2 AA Interactive Controls | Use semantic `<dialog>`, `<label htmlFor>` + `useId()`, native `onSubmit`, and `<button>` with `aria-pressed` & dynamic `aria-label` (zero clickable `<div>` or `<center>`) | `src/components/AuthDialog.tsx`, `src/components/PostStream.tsx`, `src/components/StoriesStrip.tsx` | **PASS** |
| Pusher Delta Sync & Teardown | Prepend & deduplicate by `_id` without full `/posts` refetch; cleanup `channel.unbind_all()`, `pusher.unsubscribe(channelName)`, and `pusher.disconnect()` | `src/hooks/usePusherDelta.ts` | **PASS** |

---

## 3. AI Failure Log (3-Standard Evaluation)

### Hallucination Tracking
- **Status:** No AI hallucinations or code-generation defects were detected across all 4 implementation tasks of `EX/EX0`.
- **Evidence:**
  - All TypeScript strict checks (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`) passed on every task without type errors or hallucinated APIs.
  - Installed package APIs (`react@^19.3.1`, `firebase@^13.5.1`, `zod@^4.6.7`, `pusher-js`) matched runtime and type definitions without invalid imports or deprecated v8/v1 calls.

### Engineering Analysis
- **Status:** No Code Contract violations occurred in `EX/EX0`.
- **Preventive Controls Applied:**
  - Separated Firebase initialization (`src/lib/firebase.ts`), auth lifecycle (`src/hooks/useAuth.ts`), Zod schemas (`src/schemas/auth.ts`), feed shells, and Pusher delta sync (`src/hooks/usePusherDelta.ts`) into small, single-responsibility modules.
  - Guarded Firebase and Pusher initialization against unconfigured `.env` placeholders so the application runs cleanly without runtime crashes or console warnings.
  - Revoked locally created `URL.createObjectURL` previews in `src/App.tsx` unmount cleanup to prevent memory leaks.

### Verified Manual Fix
- **Status:** Not applicable — no AI-introduced bugs required manual remediation.
- **Verification Commands Executed:**
  1. `npm --prefix EX\EX0 run typecheck` (`tsc --noEmit`) → **Exit code 0** (0 errors).
  2. `npm --prefix EX\EX0 run build` (`tsc --noEmit && vite build`) → **Exit code 0** (clean production bundle).
  3. Static pattern scan across `EX/EX0/src` for `ReactDOM.render`, `console.log`, `<center>`, Node `form-data`, `onAuthStateChanged` deps, `key=`, semantic `<button>` + `aria-pressed`/`aria-label`, and Pusher `unbind_all`/`unsubscribe`/`disconnect` → **All checks passed**.
