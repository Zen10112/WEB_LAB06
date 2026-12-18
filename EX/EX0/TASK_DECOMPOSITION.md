# TASK DECOMPOSITION — EX0 (EX 0.1, EX 0.2 & Sprint 1)

## Mục tiêu
Khởi tạo và xây dựng ứng dụng frontend độc lập cho `#JusticeForHimassTanVuu` Social Evidence Feed đạt chuẩn React 19, TypeScript Strict, WCAG 2.2 AA, Firebase v10+ Modular SDK và đồng bộ Pusher Delta.

## Danh sách Task

1. **Task 1 — Project Scaffold (Done)**
   - Khởi tạo project độc lập tại `EX/EX0` với React 19, Vite, TypeScript (`strict: true`).
   - Sử dụng `createRoot` từ `react-dom/client`, cài `zod` và `firebase` v10+ modular SDK.
   - Thiết lập `.env.example` (`VITE_*`) và `.gitignore` loại trừ `.env`.

2. **Task 2 — EX 0.1: Auth Hygiene & Accessible Auth Dialog**
   - Khởi tạo Firebase Modular SDK từ biến môi trường `VITE_*`.
   - Sửa vòng lặp `useEffect` auth: chỉ subscribe `onAuthStateChanged` một lần và cleanup đúng cách.
   - Định nghĩa Zod schemas cho đăng nhập / đăng ký.
   - Tạo modal `<dialog>` dùng `useId()`, `<label htmlFor>`, native form `onSubmit`, không dùng `<center>`.

3. **Task 3 — EX 0.2: Native FormData, Stable Keys & Pusher Delta Sync**
   - Thay `form-data` (Node-only) bằng native browser `FormData`, loại bỏ lỗi `postDat` và `console.log` trong JSX.
   - Cài đặt hook `usePusherDelta` prepend bài mới vào state, deduplicate theo `_id`, cleanup bằng `channel.unbind_all()` và `pusher.disconnect()`.

4. **Task 4 — Sprint 1: Social Evidence Feed & WCAG 2.2 AA**
   - Khai báo strict interfaces `PostProps` và `StoryProps`.
   - Xây dựng `<StoriesStrip />`, `<EvidenceUploadForm />`, `<PostStream />` với `key={post._id}`.
   - Các nút tương tác (Like, Verify, Share) dùng semantic `<button>` kèm `aria-pressed` và `aria-label`.

5. **Task 5 — Verification & Audit**
   - Kiểm tra `tsc --noEmit`, `vite build`, test liên quan và cập nhật `README.md`, `AI_FAILURE_AUDIT.md`.
