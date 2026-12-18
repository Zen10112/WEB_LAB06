# EX0 — `#JusticeForHimassTanVuu` Social Evidence Feed

Frontend độc lập cho **Exercise 0.1, Exercise 0.2 và Sprint 1** sử dụng React 19 (`createRoot`), Vite, TypeScript (`strict: true`), Zod, Firebase v10+ Modular SDK và Pusher Delta Sync.

## Cài đặt & chạy

```bash
cd EX/EX0
npm install
```

Sao chép file biến môi trường mẫu và điền giá trị thực (tùy chọn khi test live Firebase/Pusher):

```bash
cp .env.example .env
```

Chạy dev server:

```bash
npm run dev
```

Kiểm tra TypeScript và build production:

```bash
npm run typecheck
npm run build
```

## Cấu trúc chính
- `src/main.tsx` — Mount ứng dụng với `createRoot` (`react-dom/client`).
- `src/lib/firebase.ts` & `src/hooks/useAuth.ts` — Firebase Modular SDK đọc từ `VITE_*`, `onAuthStateChanged` chỉ subscribe một lần kèm `unsubscribe()`.
- `src/schemas/auth.ts` & `src/components/AuthDialog.tsx` — Native `<dialog>`, `useId()`, `<label htmlFor>`, native form `onSubmit` và validate bằng Zod.
- `src/components/StoriesStrip.tsx`, `EvidenceUploadForm.tsx`, `PostStream.tsx` — Feed shells với strict `StoryProps`/`PostProps`, native browser `FormData`, `key={post._id}`, và nút Like/Verify/Share bằng `<button>` kèm `aria-pressed`, `aria-label`.
- `src/hooks/usePusherDelta.ts` — Đồng bộ delta feed từ Pusher, prepend & deduplicate theo `_id`, cleanup `channel.unbind_all()`, `pusher.unsubscribe()`, `pusher.disconnect()`.
