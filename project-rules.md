# AI CODING RULES — WEB-LAB05
Áp dụng cho Codex khi làm EX0, EX1, EX2 và EX3 trong thư mục `EX` của dự án `WEB-LAB05`.

## 01. ĐÚNG YÊU CẦU
Chỉ làm đúng task được giao, không tự thêm chức năng.

## 02. CHIA NHỎ TASK
Làm từng bước, không tự hoàn thành cả bài khi chưa được yêu cầu.

## 03. TIẾT KIỆM TOKEN
Không phân tích dài dòng; không đọc toàn bộ project nếu không cần.

## 04. CODE ĐƠN GIẢN
Ưu tiên code dễ hiểu; không thêm thư viện hoặc cấu trúc phức tạp không cần thiết.

## 05. TYPESCRIPT & REACT
Đảm bảo type safety, dùng hooks đúng cách, không để biến thừa hoặc lỗi build.

## 06. XỬ LÝ BẤT ĐỒNG BỘ
Tránh race condition; xử lý lỗi, hủy request và ngăn thao tác trùng lặp khi cần.

## 07. HIỆU NĂNG
Tránh memory leak; cleanup timer, event listener và requestAnimationFrame.

## 08. BẢO MẬT & WCAG
Chống XSS, dùng semantic HTML, hỗ trợ keyboard và WCAG 2.2 AA khi đề yêu cầu.

## 09. KHÔNG PHÁ CODE CŨ
Chỉ sửa file liên quan, giữ nguyên chức năng đang hoạt động.

## 10. KIỂM THỬ
Kiểm tra TypeScript, build và test liên quan; không nói đã test nếu chưa chạy.

## 11. AI FAILURE AUDIT
Phát hiện, ghi nhận và sửa lỗi AI; không bịa lỗi để đủ số lượng.

## 12. GIT & COMMIT
Đề xuất commit theo từng task; không tự commit hoặc push khi chưa được yêu cầu.

## 13. PHẢN HỒI NGẮN GỌN
Chỉ báo file đã sửa, nội dung sửa, kết quả test và commit đề xuất.

## 14. THỨ TỰ ƯU TIÊN
Đúng yêu cầu → Code an toàn → Không lỗi → Dễ bảo trì → Tiết kiệm token.

## QUY TẮC BỔ SUNG KHI SỬA CODE
- Đọc file liên quan trước khi sửa.
- Không tự refactor toàn bộ project.
- Không chạy lại test nhiều lần nếu không cần.
- Không tự tìm web nếu tài liệu và code hiện tại đã đủ.
- Không tự nhận code hoàn chỉnh nếu vẫn còn lỗi.
- Khi được yêu cầu xuất code để thay thế, cung cấp full file.

## QUY TẮC RIÊNG CHO WEB-LAB04

### Cấu trúc Homework
- Mỗi Homework phải chạy độc lập và có `README.md`, `TASK_DECOMPOSITION.md` và `AI_FAILURE_AUDIT.md` riêng trong thư mục của bài.

### Backend và MongoDB Local
- Dùng MongoDB Community Server cục bộ tại `mongodb://127.0.0.1:27017/`. Không dùng Atlas, không deploy và không phụ thuộc vào MCP.
- HW1 dùng `lab04_hw1`, HW2 dùng `lab04_hw2`, HW4 dùng `lab04_hw4`. HW3 không cần database.
- Backend dùng Express. Với Homework có database, dùng Mongoose 8, đọc `MONGODB_URI` từ `.env`, cung cấp `.env.example` trỏ tới database của bài và có seed script chạy được nhiều lần mà không tạo dữ liệu trùng lặp.
- Không xóa dữ liệu hiện có hoặc truy cập database ngoài phạm vi Homework đang làm, kể cả khi chạy seed hoặc kiểm thử.

### Quy trình thực hiện task
- Tuân thủ thứ tự Contract → Fail Test → Implement → Refactor. Chỉ thực hiện task được giao, không làm trước chức năng khác.

### Bằng chứng cho AI_FAILURE_AUDIT.md
- Trong quá trình lập trình, lưu bằng chứng của các lỗi AI thực sự phát sinh để ghi vào `AI_FAILURE_AUDIT.md` của bài.
- Mục tiêu khoảng 3 lỗi tiêu biểu mỗi bài, không bắt buộc đủ số lượng. Nếu không phát sinh lỗi AI, ghi nhận trung thực.
- Không bịa lỗi, cố tình tạo lỗi để sửa, giả mạo log hoặc tính failing test có chủ đích trong TDD là lỗi AI.

### Commit và báo cáo
- Sau mỗi task, chỉ đề xuất một atomic Conventional Commit. Không tự commit hoặc push.
- Phản hồi ngắn gọn, gồm file đã sửa, nội dung thay đổi, kết quả kiểm thử thực tế và commit đề xuất.


## QUY TẮC RIÊNG CHO WEB-LAB05

### Phạm vi và cấu trúc Exercise
- Người dùng cung cấp đề bài theo từng Exercise. Chỉ thực hiện Exercise được giao, không suy đoán yêu cầu của các Exercise chưa được cung cấp.
- Mỗi Exercise phải chạy độc lập trong thư mục tương ứng (`EX/EX0`, `EX/EX1`, `EX/EX2` hoặc `EX/EX3`) và có `TASK_DECOMPOSITION.md`, `README.md` và `AI_FAILURE_AUDIT.md` riêng trong thư mục đó.
- Không chỉnh sửa source code của Exercise khác.
- Chỉ triển khai backend, MongoDB, WebSocket hoặc deployment khi đề bài của Exercise đang làm yêu cầu. Các quy tắc backend và MongoDB dành riêng cho WEB-LAB04 chỉ áp dụng cho Homework của Lab 4.

### Quy trình thực hiện
- Tuân thủ thứ tự Contract → Fail Test → Implement → Refactor. Xác định Code Contract và kiểm tra test liên quan thất bại vì đúng lý do trước khi triển khai. Chạy lại test sau khi triển khai và sau khi refactor.
- Ưu tiên code đơn giản, dễ hiểu, đúng Code Contract và tiết kiệm token.

### Bằng chứng cho AI_FAILURE_AUDIT.md
- **Hallucination Tracking** — Ghi bằng chứng ngay khi phát hiện lỗi AI thực sự trong quá trình phát triển. Nêu đầu ra hoặc giả định sai của AI, cách phát hiện và bằng chứng thực tế, chẳng hạn đoạn mã, log hoặc kết quả kiểm thử.
- **Engineering Analysis** — Phân tích nguyên nhân gốc, điều khoản Code Contract bị vi phạm (nếu có) và ảnh hưởng thực tế của lỗi.
- **Verified Manual Fix** — Ghi cách sửa thủ công và bằng chứng xác minh sau khi sửa. Nêu lệnh hoặc bước kiểm tra đã thực hiện cùng kết quả thực tế. Nếu việc sửa hoặc xác minh còn chờ, ghi rõ trạng thái.
- Mục tiêu khoảng 3 lỗi tiêu biểu cho mỗi Exercise nếu có. Ghi số lỗi thực tế, kể cả khi không phát sinh lỗi nào.
- Tuyệt đối không bịa lỗi, cố tình tạo lỗi để sửa hoặc giả mạo log hay kết quả kiểm thử. Không tính failing test có chủ đích trong TDD hoặc lỗi do giảng viên cố tình chèn vào là AI failure.

### Commit
- Sau mỗi task, chỉ đề xuất một atomic Conventional Commit. Không tự commit hoặc push.
