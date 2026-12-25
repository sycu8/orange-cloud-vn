# Orange Cloud

[**Mở trang chủ**](https://orangecloud.vn/) &nbsp; · &nbsp; [Chạy local](#chạy-local) · [Deploy](#deploy) · [Tài trợ](#tài-trợ)

Khám phá các dự án của Cường Lê Sỹ, xem trạng thái dịch vụ và kiểm tra cách một website phân phối nội dung.

Orange Cloud is a directory of independent projects built on Cloudflare, with project profiles, live service status and an edge coverage tool.

> **Bắt đầu** · Chọn một dự án để xem công nghệ sử dụng. Với một tên miền cụ thể, mở [công cụ kiểm tra edge](https://lookup.orangecloud.vn/) để đối chiếu DNS và CDN.

Trang cá nhân của [Cường Lê Sỹ](https://github.com/sycu8). **Đây là dự án cá nhân.** Không phải ấn phẩm, sản phẩm, hay kênh của Cloudflare, Inc. Monogram trên trang là dấu gốc. Tuyên bố đầy đủ nằm ở mục Pháp lý trên chính trang.

## Chạy local

```bash
npm install
npm run dev
```

Mở địa chỉ Wrangler in ra, thường là `http://localhost:8787`.

```bash
npm test
npm run check
```

## Deploy

Đẩy lên `main` là GitHub Actions chạy `npx wrangler deploy`. Workflow dùng hai secret của repository:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Worker phục vụ static assets, thêm security header, và trả:

- `GET /api/health` — health check đơn giản
- `GET /api/status` — trạng thái + uptime % của các domain dự án (cron 5 phút, lưu KV)

Trang [trạng thái](https://orangecloud.vn/status/) hiển thị lịch sử 7, 30 và 90 ngày theo UTC, kể cả hôm nay. Tỷ lệ hoạt động bằng tổng lượt kiểm tra thành công chia cho tổng lượt đã ghi nhận trong khoảng đang xem. Ngày thiếu dữ liệu có màu xám và không tham gia phép tính.

API `/api/status` giữ nguyên 7 cột mỗi tên miền và các chỉ số 24 giờ, 7 ngày gần nhất. Thêm `?days=30` hoặc `?days=90` để mở rộng `history`. Worker lưu số liệu các ngày đã kết thúc trong `STATUS_KV` tại `status:daily:v1`, cập nhật khi sang ngày UTC mới. Lần đầu dùng lịch sử sẵn có. Dữ liệu chi tiết vẫn giới hạn ở 2.016 lượt mỗi tên miền.

Thời gian phản hồi (`responseMs`) là trung bình các lượt kiểm tra thành công trong ngày, làm tròn theo mili giây. Biểu đồ của mỗi tên miền có thang đo riêng. Các ngày không có lượt thành công trả về `null`. Tỷ lệ hoạt động vẫn tính cả lượt lỗi.

Tham số `days=7`, `days=30` hoặc `days=90` bổ sung `incidents` cho từng tên miền. Một sự cố bắt đầu từ lượt lỗi đầu tiên quan sát được trong dữ liệu và kết thúc khi có lượt thành công kế tiếp. Nếu cách nhau hơn 7 phút 30 giây, các lượt đo mất tính liên tục và thời điểm khôi phục được đánh dấu chưa xác định. Các mốc là thời gian kiểm tra, không phải thời điểm gián đoạn chính xác. Bảng sự cố có thể bao gồm lỗi riêng của trình giám sát.

Host chính thức là https://orangecloud.vn. `workers_dev` và preview URL đang tắt, nên `*.workers.dev` không phải bản công khai. HTML trên host khác apex vẫn gửi `X-Robots-Tag: noindex`.

Deploy tay, khi đã có token trong môi trường:

```bash
npm run deploy
```

## Tài trợ

[Buy Me a Coffee](https://buymeacoffee.com/sycule) — lời mời ủng hộ cá nhân, tự nguyện.

## Community initiative

Orange Cloud is an independent nonprofit-oriented personal initiative building AI/ML tools and educational, social and humanitarian technology projects. Development uses AI-assisted vibe coding with human review and deployment on Cloudflare; there is no official Cloudflare affiliation.

- [VNciv](https://vnciv.orangecloud.vn/)
- [Impact](https://orangecloud.vn/impact/)
- [Support & Partners](https://orangecloud.vn/support/)
- [Transparency](https://orangecloud.vn/transparency/)
- [Submit an Idea](https://orangecloud.vn/submit-idea/) through public GitHub Issues
- [Contributing](CONTRIBUTING.md) through GitHub

Public roadmap deferred. No D1/Turnstile submission backend claimed or enabled.
