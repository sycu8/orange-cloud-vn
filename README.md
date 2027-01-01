# Orange Cloud

Trang chủ studio cá nhân của **Cường Lê Sỹ** (GitHub [@sycu8](https://github.com/sycu8)).

**Đang chạy:** https://orangecloud.vn

Trường homepage trên GitHub (About → Website) nên là `https://orangecloud.vn`.

Các hồ sơ sản phẩm — giới thiệu ngắn, mốc, và stack — cho thấy Cloudflare Developer Platform khi được giao việc thật. Trang có tiếng Việt và tiếng Anh. Mỗi dự án có một trang riêng dưới `/projects/`, khai trong sitemap.

**Đây là dự án cá nhân.** Không phải ấn phẩm, sản phẩm, hay kênh của Cloudflare, Inc. Monogram trên trang là dấu gốc. Tuyên bố đầy đủ nằm ở mục Pháp lý trên chính trang.

## Danh mục dự án

[draw.fyi · EdgeSketch](https://draw.fyi/) có [trang giới thiệu](https://orangecloud.vn/projects/draw-fyi/) và [Agent Skills](https://github.com/sycu8/draw-fyi-skill).

[Hành trình](https://orangecloud.vn/journey/) kể về quá trình làm 25 dự án cùng AI. [Orange Cloud Foundation](https://orangecloud.vn/foundation/) tiếp nhận đề nghị hỗ trợ kỹ thuật miễn phí cho dự án cộng đồng. Biểu mẫu GitHub là công khai.

Mỗi trang dự án có sơ đồ tương tác bằng tiếng Việt và tiếng Anh. Các nhánh cùng cột trong `src/flows.ts` biểu diễn nguồn dữ liệu, lựa chọn hoặc kết quả song song. Sơ đồ trên web, liên kết draw.fyi và JSON tải xuống dùng chung đồ thị.

Cập nhật `src/project-catalog.ts`, `src/flows.ts` và danh sách song ngữ trong `public/index.html`, sau đó chạy `node --experimental-strip-types scripts/render-project-pages.mjs` để tạo lại trang dự án và sitemap. Chỉ liên kết đến mã nguồn công khai.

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

## Hoạt động dự án

- [Dashboard](https://orangecloud.vn/impact/) hiển thị dữ liệu từ `/api/status` và `/api/impact`. Kiểm tra uptime mỗi 5 phút. Số yêu cầu HTTP bao gồm bot và tài nguyên tĩnh, không đại diện cho số người hưởng lợi.
- Worker đọc GitHub vào phút 05 mỗi giờ, chỉ tổng hợp kho công khai được liên kết trong danh mục. Bản phát hành mới được hiển thị khi có, nếu không thì dùng mốc đẩy mã. Bản ghi gần nhất nằm ở `portfolio-github-v1`.
- GitHub Actions chạy `scripts/sync-traffic.mjs` vào phút 23 mỗi giờ. Token cần quyền đọc vùng và Analytics cho orangecloud.vn, chayrung.vn, draw.fyi, pregnancymeal.tips cùng quyền ghi KV hiện có. Chỉ tổng hợp các hostname trong `scripts/traffic.mjs`. Dữ liệu 24 giờ trong `portfolio-traffic-v1` chỉ được thay thế sau khi cả bốn truy vấn thành công. Khi bị gián đoạn, dashboard giữ mốc đo thật.
- Cập nhật bản mô tả luồng trong `src/architecture.ts`, sau đó chạy `node --experimental-strip-types scripts/render-project-pages.mjs`. Liên kết draw.fyi chỉ chứa loại dịch vụ và kết nối. Tệp trong `public/diagrams/` giữ tên thành phần. Đây là sơ đồ logic chọn lọc. Không đưa tài khoản, khóa hoặc hạ tầng riêng vào dữ liệu công khai.
