// Available without cookies, ad scripts, or client-side rendering.
export const privacyLink = '<div style="text-align:center;padding:1rem"><a href="/privacy/" lang="vi" data-en="Privacy and ad choices">Quyền riêng tư và lựa chọn quảng cáo</a> · <a href="/privacy/#en" lang="en">Privacy &amp; ad choices</a></div>';

export const privacyPage = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Quyền riêng tư · Privacy | Orange Cloud</title><link rel="canonical" href="https://orangecloud.vn/privacy/"></head>
<body style="max-width:44rem;margin:auto;padding:1.5rem;font:17px/1.65 system-ui;color:#192f42">
<nav><a href="/">Orange Cloud</a> · <a href="#en" lang="en">English</a></nav>
<main><h1>Quyền riêng tư và quảng cáo</h1><p>Cập nhật ngày 25/12/2026 · Lê Sỹ Cường</p>
<p>Chính sách này áp dụng cho orangecloud.vn và phần quảng cáo của Orange Cloud trên các tên miền phụ. Mỗi ứng dụng có thể có chính sách riêng cho các tính năng khác.</p>
<h2>Dữ liệu và mục đích sử dụng</h2>
<p>Trang chủ lưu lựa chọn ngôn ngữ và giao diện trong trình duyệt. Cloudflare xử lý thông tin kỹ thuật như địa chỉ IP, đường dẫn, trình duyệt và mã phản hồi để phân phối nội dung, đo hiệu năng và chống lạm dụng. Công cụ kiểm tra tên miền gửi tên miền bạn nhập đến dịch vụ tra cứu. Không nhập thông tin bí mật.</p>
<h2>Quảng cáo và lựa chọn của bạn</h2>
<p>Trên một số trang công khai, Google AdSense và đối tác quảng cáo có thể đọc và đặt cookie, sử dụng điểm ảnh theo dõi, địa chỉ IP và mã thiết bị để phân phối, đo lường quảng cáo và phát hiện gian lận. Nếu được phép, quảng cáo có thể dựa trên những lần bạn truy cập trang này và các trang khác.</p>
<p>Khi có thông báo xin phép, bạn có thể đồng ý, từ chối hoặc chọn từng mục. Để thay đổi hoặc rút lại lựa chọn, mở phần cài đặt quyền riêng tư và cookie trên trang có thông báo. Bạn có thể chặn hoặc xóa cookie trong trình duyệt, tắt cá nhân hóa tại <a href="https://myadcenter.google.com/">Trung tâm quảng cáo</a> và xem <a href="https://policies.google.com/technologies/partner-sites?hl=vi">cách Google xử lý dữ liệu</a>. Từ chối cá nhân hóa vẫn có thể thấy quảng cáo theo ngữ cảnh.</p>
<section lang="en" id="en"><h1>Privacy and advertising</h1><p>Updated 25 December 2026 · Lê Sỹ Cường</p>
<p>This notice covers orangecloud.vn and Orange Cloud advertising on its subdomains. Individual apps may have separate policies for their other features.</p>
<h2>What we use and why</h2><p>The homepage stores your language and theme in local storage. Cloudflare processes technical information such as IP address, path, browser and response status for delivery, performance measurement and abuse prevention. The domain checker sends the domain you enter to lookup services. Keep sensitive information out of that field.</p>
<h2>Advertising and your choices</h2>
<p>On selected public pages Google AdSense and third-party advertising partners may set and read cookies and use web beacons, IP addresses and device identifiers to serve and measure ads and prevent fraud. Where permitted, advertising cookies may personalize ads based on visits to this and other websites.</p>
<p>Where shown, the consent message lets you accept, decline or manage individual choices. Use the privacy and cookie settings link on a page showing the message to change or withdraw consent. You can also block or delete browser cookies, turn off personalization in <a href="https://myadcenter.google.com/">My Ad Center</a> and review <a href="https://policies.google.com/technologies/partner-sites">how Google uses data</a>. Contextual ads may still appear.</p></section>
<p>Đối tác khác · Other vendors — <a href="https://optout.aboutads.info/">AdChoices</a></p>
<p>Liên hệ · Contact — <a href="https://github.com/sycu8">Lê Sỹ Cường</a></p></main></body></html>`;

export function adPage(url: URL, request: Request) {
  // Query strings and authenticated sessions can carry private information,
  // even on a public project URL. Apply the same rule as the zone snippet.
  return /^\/(?:about\/|impact\/|transparency\/|projects\/[a-z0-9-]+\/)?$/.test(url.pathname)
    && !url.search
    && !request.headers.has("authorization") && !request.headers.has("cf-access-jwt-assertion")
    && !/(?:^|;\s*)[^=;]*(?:session|auth|jwt|access_token)[^=;]*=/i.test(request.headers.get("cookie") ?? "");
}
