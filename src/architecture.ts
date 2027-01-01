// Public logical paths only. No host inventory, credentials, account IDs or customer data.
type Flow = [types:string, labels:string, local:string, vi:string, en:string];
export const FLOWS: Record<string,Flow> = {
  "draw-fyi": ["browser workers ai browser","Architecture brief|Template search|Workers AI|Diagram editor","Mô tả hệ thống|Tìm mẫu|Workers AI|Trình vẽ",
    "Mô tả hệ thống cần vẽ. Tìm kiếm dùng AI để chọn mẫu phù hợp, sau đó bạn chỉnh sơ đồ ngay trong trình duyệt.",
    "Describe the system. AI search matches the brief to a template, then you edit the diagram in the browser."],
  "orange-code": ["github workers aig model github","Repository|Workspace|AI Gateway|Coding model|Pull request","Kho mã|Không gian làm việc|AI Gateway|Mô hình lập trình|Pull request",
    "Trợ lý đọc mã và gửi ngữ cảnh qua AI Gateway. Bạn kiểm tra bản sửa, chạy thử và quyết định có mở pull request hay không.",
    "The assistant reads code and routes context through AI Gateway. You review the diff and tests before deciding whether to open a pull request."],
  "cloudflare-f5": ["browser waf f5 origin","Browser|Cloudflare WAF|F5 BIG-IP|Application","Trình duyệt|Cloudflare WAF|F5 BIG-IP|Ứng dụng",
    "Trong mô hình minh họa, WAF kiểm tra yêu cầu trước khi BIG-IP chọn máy chủ. Khi mất phiên, hãy đối chiếu cookie với máy chủ được chọn.",
    "In this example, WAF inspects a request before BIG-IP selects a backend. To diagnose a lost session, compare its cookie with the selected backend."],
  drivewave: ["user workers model user","Topic selection|DriveWave|Briefing|Audio player","Chọn chủ đề|DriveWave|Bản tin|Trình phát",
    "Người nghe chọn chủ đề. Ứng dụng tổng hợp bản tin, chuẩn bị lời đọc và phát âm thanh theo ngôn ngữ đã chọn.",
    "The listener picks topics. The app compiles a briefing, prepares a script and plays audio in the selected language."],
  "xe-bay-sai-gon": ["browser workers browser user","Browser|Static assets|Three.js|3D scene","Trình duyệt|Tệp tĩnh|Three.js|Cảnh 3D",
    "Worker phân phối tệp trò chơi. Three.js dựng thành phố và cập nhật góc nhìn trên thiết bị theo thao tác lái xe.",
    "A Worker delivers game files. Three.js renders the city on the device and updates the camera as the player steers."],
  "thanh-bai": ["workers browser user browser","Game files|Card table|Player action|Game view","Tệp trò chơi|Bàn bài|Lượt chơi|Giao diện",
    "Sau khi tải trò chơi, người chơi chọn lá bài hoặc phép thuật. Giao diện cập nhật bàn chơi theo diễn biến của lượt.",
    "After the game loads, the player chooses a card or spell. The board displays the outcome of the turn."],
  "telegram-cf-assistant": ["user workers agent user","Telegram|Worker|Agents SDK|Reply","Telegram|Worker|Agents SDK|Phản hồi",
    "Tin nhắn từ nhóm được phép đến Worker. Trợ lý dùng ngữ cảnh gần đây để soạn phản hồi cho nhóm.",
    "A message from an approved chat reaches the Worker. The agent uses recent context to reply to the chat."],
  "samsung-tv-home": ["user browser custom","Samsung TV|Tizen web app|App shortcuts","TV Samsung|Ứng dụng Tizen|Lối tắt",
    "TV mở gói ứng dụng Tizen. Màn hình chính hiển thị các lối tắt để người xem chọn ứng dụng bằng điều khiển.",
    "The TV launches a Tizen package. The home screen displays shortcuts for the viewer to select with the remote."],
  vnciv: ["browser workers browser user","Province selection|VNciv API|Map layers|Comparison","Chọn tỉnh|VNciv API|Lớp bản đồ|So sánh",
    "Chọn tỉnh và chỉ số để xem dữ liệu tương ứng. Bản đồ tô màu từng địa phương giúp so sánh trực quan.",
    "Select a province and indicator to retrieve the matching data. The map shades each locality for comparison."],
  "edge-coverage": ["browser workers dns browser","Hostname|Edge checker|DNS resolvers|Comparison","Tên miền|Kiểm tra edge|Phân giải DNS|So sánh",
    "Worker hỏi nhiều trình phân giải DNS công khai rồi trả về các bản ghi để đối chiếu.",
    "The Worker queries multiple public DNS resolvers and returns their records for comparison."],
  onboarding: ["docs custom pages browser","Tutorials|Astro|Cloudflare Pages|Learning hub","Bài hướng dẫn|Astro|Cloudflare Pages|Trang học",
    "Astro dựng nội dung hướng dẫn thành các trang học. Người học chọn chủ đề, xem bài và mở tài liệu gốc.",
    "Astro builds tutorials into study pages. Learners browse a topic, preview a lesson and follow the original documentation."],
  "cf-ready": ["github user docs","Repository|CF Ready CLI|Report","Kho mã|CF Ready CLI|Báo cáo",
    "CLI đọc cấu hình trong kho mã và tổng hợp các hạng mục cần kiểm tra trước khi triển khai.",
    "The CLI reads repository settings and reports checks to complete before deployment."],
  "case-helper": ["browser workers ai docs","Case details|Analysis request|Workers AI|Case draft","Nội dung sự cố|Yêu cầu phân tích|Workers AI|Bản nháp",
    "Khi bạn chọn phân tích, trợ lý dùng nội dung được cung cấp để gợi ý bằng chứng và tạo bản nháp yêu cầu hỗ trợ.",
    "When you request analysis, the assistant uses the supplied context to suggest evidence and draft a support case."],
  "one-man-company": ["user workers queues r2","Founder brief|Coordinator|Task queue|Artifacts","Ý tưởng|Điều phối|Hàng đợi|Kết quả",
    "Người sáng lập mô tả ý tưởng. Hệ thống điều phối công việc và lưu kết quả theo từng dự án trên R2.",
    "A founder submits an idea. The coordinator queues tasks and stores each project's output in R2."],
  oclaunch: ["browser workers d1 browser","Product submission|Launch API|D1|Discovery","Đăng sản phẩm|Launch API|D1|Khám phá",
    "Thông tin sản phẩm được xử lý qua API. Trang khám phá hiển thị các bản phát hành công khai.",
    "The API processes product details. The discovery page displays public releases."],
  "hr-platform": ["browser workers r2 browser","Employee portal|Access checks|Private payslips|Document view","Cổng nhân viên|Kiểm tra quyền|Phiếu lương|Xem tài liệu",
    "Nhân viên chọn phiếu lương. Dịch vụ kiểm tra quyền trước khi trả về tài liệu từ kho lưu trữ riêng.",
    "An employee selects a payslip. The service checks permissions before returning the file from private storage."],
  bhxh: ["browser workers docs browser","Question|BHXH assistant|Source material|Answer","Câu hỏi|Trợ lý BHXH|Tài liệu nguồn|Trả lời",
    "Người dùng đặt câu hỏi về bảo hiểm xã hội và nhận câu trả lời kèm nguồn để tự đối chiếu.",
    "A visitor asks a social insurance question and receives an answer with references to check."],
  pulsewatch: ["user workers queues ai browser","Monitor|Discovery|Crawl queue|Sentiment|Dashboard","Theo dõi|Tìm nguồn|Hàng đợi|Sắc thái|Thống kê",
    "Bộ theo dõi tìm bài viết liên quan. Hàng đợi xử lý từng nguồn trước khi AI phân tích sắc thái và hiển thị kết quả.",
    "A monitor finds relevant mentions. A queue processes sources before AI evaluates sentiment for the dashboard."],
  pitchintel: ["schedule workers d1 browser","Fixture sync|Data checks|Match data|Match page","Đồng bộ lịch|Đối chiếu|Dữ liệu trận|Trang trận đấu",
    "Tác vụ định kỳ đồng bộ lịch thi đấu. Trang trận đấu hiển thị dữ liệu đã kiểm tra và giữ riêng dự báo trước giờ bóng lăn.",
    "A scheduled job syncs fixtures. Match pages show checked data and keep pre-match predictions separate from results."],
  "poker-faces": ["browser workers do users","Player|WebSocket|Room state|Table updates","Người chơi|WebSocket|Phòng chơi|Trạng thái bàn",
    "Mỗi phòng có một Durable Object duy trì trạng thái bàn và đồng bộ thay đổi qua WebSocket.",
    "A Durable Object maintains each room's table state and synchronizes changes over WebSockets."],
  "vn-market": ["schedule workers ai d1 browser","News sync|Source feeds|Workers AI|News archive|Daily briefing","Đồng bộ tin|Nguồn tin|Workers AI|Kho tin|Bản tin ngày",
    "Worker lấy tin từ các nguồn đã chọn. Bản tóm tắt cùng đường dẫn bài gốc được đưa vào bản tin.",
    "The Worker collects selected feeds. The briefing presents summaries alongside links to original articles."],
  "pregnancy-meal": ["browser workers browser user","Preferences|Next.js|Meal plan|Shopping list","Tùy chọn|Next.js|Thực đơn|Danh sách mua",
    "Chọn giai đoạn và khẩu vị. Ứng dụng hiển thị thực đơn bảy ngày và danh sách nguyên liệu cần mua.",
    "Select a stage and cuisine. The app presents seven days of meals and the corresponding shopping list."],
  vivaage: ["browser workers search ai browser","Question|VivaAge|AI Search|Workers AI|Sourced answer","Câu hỏi|VivaAge|AI Search|Workers AI|Trả lời có nguồn",
    "Trợ lý tìm nội dung liên quan trong thư viện để soạn câu trả lời kèm tài liệu tham khảo.",
    "The assistant retrieves relevant library content to compose an answer with references."],
  insights: ["docs custom workers browser","Source articles|Editorial summary|Web frontend|Reader","Bài gốc|Tóm tắt|Trang tin|Bạn đọc",
    "Bản tin tiếng Việt tóm lược nội dung công nghệ và dẫn người đọc đến bài gốc để tìm hiểu thêm.",
    "Vietnamese summaries introduce technology news and link readers to the original reporting."],
  firetrace: ["cloud r2 workers browser","Satellite data|R2|Map API|Hotspot map","Dữ liệu vệ tinh|R2|API bản đồ|Bản đồ nhiệt",
    "Bản đồ tải dữ liệu điểm nhiệt theo khu vực. Một điểm nhiệt vệ tinh chưa đủ để xác nhận có cháy rừng.",
    "The map loads hotspot data for the area. A satellite hotspot alone does not confirm a wildfire."],
  ancu: ["browser workers d1 browser","Home selection|Property API|Project data|Comparison","Chọn căn nhà|API nhà ở|Dữ liệu dự án|So sánh",
    "Chọn dự án để xem dữ liệu nhà ở, so sánh mặt bằng và không gian theo tiêu chí của bạn.",
    "Select a development to explore property data and compare floor plans against your priorities."],
};

export function diagram(slug: string, title:string) {
  const [types,labels,,,en] = FLOWS[slug];
  const names=labels.split("|");
  const nodes=types.split(" ").map((type,i)=>({
    id:"n"+i,type,x:100+i*244,y:180,w:180,h:110,name:names[i],desc:names[i],
    color:["#3072ca","#f26619","#7859cc","#148477","#3072ca"][i]
  }));
  const edges=nodes.slice(1).map((node,i)=>({id:"e"+i,a:nodes[i].id,b:node.id,label:"",dash:false,color:"#64758c"}));
  return {title,zone:"Orange Cloud",frame:false,prompt:en,options:[],template:-1,nodes,edges};
}
export function drawUrl(slug:string) {
  const types=FLOWS[slug][0].split(" ");
  const pairs=types.slice(1).map((_,i)=>"0"+i+"0"+(i+1)).join("");
  return "https://draw.fyi/s/1/"+types.join(".")+"/"+pairs;
}

export function renderArchitecture(slug:string) {
  const [,labels,local,vi,en]=FLOWS[slug];
  const steps=labels.split("|");
  const translations=local.split("|");
  return `<section class="architecture" id="architecture" aria-labelledby="arch-heading">
  <div class="studio-head">
    <h2 id="arch-heading" data-en="How it works">Cách hoạt động</h2>
    <span class="source" data-en="Logical flow · ${steps.length} steps">Sơ đồ khái quát · ${steps.length} bước</span>
  </div>
  <p data-en="${en}">${vi}</p>
  <div class="flow">
    ${steps.map((label,i)=>`<button class="node" type="button" aria-pressed="${i===0}"><small>0${i+1}</small><strong data-en="${label}">${translations[i]}</strong></button>`).join("\n    ")}
  </div>
  <div class="flow-tools">
    <button type="button" class="btn" data-run data-en="Run flow">Chạy mô phỏng</button>
    <output aria-live="polite">01 / 0${steps.length} · ${translations[0]}</output>
  </div>
  <div class="actions">
    <a class="btn btn-solid" target="_blank" rel="noopener noreferrer" href="${drawUrl(slug)}" data-en="Edit in draw.fyi ↗">Chỉnh trên draw.fyi ↗</a>
    <a class="btn" download href="/diagrams/${slug}.json" data-en="Download JSON">Tải JSON</a>
  </div>
  <p class="source" data-en="The editor link shares component types and connections. Import the JSON in draw.fyi to keep the project labels.">Liên kết mở các loại thành phần và kết nối. Để giữ nguyên tên từng bước, hãy nhập tệp JSON vào draw.fyi.</p>
</section>`;
}
