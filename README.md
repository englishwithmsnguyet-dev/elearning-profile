# E-LEARNING PROFILE – ENGLISH WITH MISS NGUYET

Cổng học tập trung tâm & Hồ sơ theo dõi học tập VSTEP B1 / B2 kết nối toàn bộ 30 trang web kỹ năng của **English with Miss Nguyet**.

- **Đường dẫn dự kiến:** `https://englishwithmsnguyet-dev.github.io/elearning-profile/`
- **Backend đồng bộ:** `GOOGLE_SHEET_ACCESS_LOGGER.gs` (v4.0)

## Hướng dẫn kích hoạt (2 bước – 2 phút)

### Bước 1: Cập nhật Google Apps Script lên bản v4.0 (giữ nguyên link Web App cũ)
1. Mở File Google Sheet Tổng → **Tiện ích mở rộng (Extensions)** → **Apps Script**.
2. Dán toàn bộ nội dung file `GOOGLE_SHEET_ACCESS_LOGGER.gs` vào `Code.gs` → nhấn **Lưu (Cmd+S)**.
3. Chọn hàm `testSetup` trên thanh công cụ → bấm **Chạy (Run)** để tự động tạo 3 tab mới: `TaiKhoanHocVien`, `BaiTapDuocGiao`, `NhanXetGiaoVien`.
4. Bấm **Triển khai (Deploy)** → **Quản lý các bản triển khai (Manage deployments)** → bấm biểu tượng cây bút **Chỉnh sửa (Edit)** → Phiên bản chọn **Phiên bản mới (New version)** → bấm **Triển khai (Deploy)**.

### Bước 2: Đẩy lên GitHub Pages (`englishwithmsnguyet-dev.github.io/elearning-profile/`)
1. Vào GitHub tài khoản `englishwithmsnguyet-dev` → tạo 1 repository mới tên **`elearning-profile`** (Public, để trống không tạo README).
2. Nhấp đúp chạy file **`ĐỒNG BỘ TẤT CẢ LÊN GITHUB.command`** trong thư mục `Desktop/WEBSITE` (hoặc chạy `git push -u origin main` trong thư mục `elearning-profile`).
3. Vào **Settings → Pages** của repo `elearning-profile` → chọn Branch `main` (`/root`) → **Save**. Chờ 1–2 phút là trang web chạy chính thức!
