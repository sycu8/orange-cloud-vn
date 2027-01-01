// Public walkthroughs. Each column is a stage. Rows within a stage are parallel paths.
type Step = [service:string, vi:string, en:string, detailVi:string, detailEn:string];
type Flow = {vi:string, en:string, stages:Step[][]};
export const FLOWS: Record<string, Flow> = {
  "draw-fyi": {
    vi: "Mô tả hệ thống cần vẽ. Tìm kiếm dùng AI để chọn mẫu phù hợp, sau đó bạn chỉnh sơ đồ ngay trong trình duyệt.",
    en: "Describe the system. AI search matches the brief to a template, then you edit the diagram in the browser.",
    stages: [
      [
        ["browser", "Mô tả nhu cầu", "Design brief", "Thử nhập “website bán hàng có CDN và máy chủ gốc” để tìm sơ đồ khởi đầu.", "Try “storefront with a CDN and an origin server” as your starting point."],
      ],
      [
        ["ai", "Tìm bằng AI", "AI search", "AI đối chiếu yêu cầu với thư viện 200 mẫu để gợi ý kiến trúc gần nhất.", "AI matches the brief against 200 existing templates and suggests relevant architectures."],
      ],
      [
        ["browser", "Chỉnh sơ đồ", "Edit canvas", "Chọn mẫu, kéo thêm dịch vụ và nối trình duyệt với CDN rồi đến máy chủ gốc.", "Pick a template, drag services onto the canvas and connect browser, CDN and origin."],
      ],
      [
        ["cdn", "Có bản lưu", "Cache hit", "Trong ví dụ mô phỏng, CDN đã có bản hợp lệ nên trả nội dung ngay tại biên.", "In the simulation, a valid cached copy lets the CDN serve the request at the edge."],
        ["origin", "Chưa có bản lưu", "Cache miss", "Khi thiếu bản lưu, yêu cầu đi tiếp tới máy chủ gốc để lấy nội dung.", "Without a cached copy, the request continues to the origin to fetch the content."],
      ],
      [
        ["browser", "Phản hồi từ biên", "Edge response", "Theo dõi đường đi ngắn hơn trên sơ đồ khi CDN trả kết quả cho trình duyệt.", "Trace the shorter path back to the browser when the CDN serves the response."],
        ["net", "Phản hồi qua CDN", "Origin via CDN", "Xem đường về qua CDN, rồi xuất JSON để chỉnh tiếp hoặc SVG để chia sẻ.", "Trace the return path through the CDN, then export JSON for editing or SVG for sharing."],
      ],
    ],
  },
  "orange-code": {
    vi: "Trợ lý đọc mã và gửi ngữ cảnh qua AI Gateway. Bạn kiểm tra bản sửa, chạy thử và quyết định có mở pull request hay không.",
    en: "The assistant reads code and routes context through AI Gateway. You review the diff and tests before deciding whether to open a pull request.",
    stages: [
      [
        ["github", "Chọn kho mã", "Select repo", "Mở kho mã và nhánh làm việc, rồi nêu hành vi cần thay đổi và cách kiểm tra.", "Choose a repository and branch, then describe the expected behavior and how to test it."],
      ],
      [
        ["workers", "Không gian làm việc", "Workspace", "Trợ lý đọc các tệp liên quan để xác định phần mã cần sửa.", "The assistant reads relevant files to locate the code that needs to change."],
      ],
      [
        ["aig", "AI Gateway", "AI Gateway", "Yêu cầu kèm ngữ cảnh được chuyển đến mô hình phù hợp với tác vụ lập trình.", "The gateway routes the task and its context to a suitable coding model."],
      ],
      [
        ["model", "Bản sửa đề xuất", "Proposed diff", "Mô hình đề xuất thay đổi. Xem từng dòng thêm và xóa để phát hiện sửa ngoài phạm vi.", "The model proposes changes. Inspect added and removed lines for unintended edits."],
        ["sandbox", "Chạy kiểm thử", "Test run", "Chạy thử bản sửa trong môi trường riêng và đối chiếu kết quả với hành vi mong đợi.", "Run the changes in isolation and compare the result with the expected behavior."],
      ],
      [
        ["github", "Duyệt và mở PR", "Review and open PR", "Đọc cả bản sửa lẫn kết quả kiểm thử. Bạn quyết định sửa tiếp hay mở pull request.", "Review the diff alongside the tests. Decide whether to revise the patch or open a pull request."],
      ],
    ],
  },
  "cloudflare-f5": {
    vi: "Trong mô hình minh họa, WAF kiểm tra yêu cầu trước khi BIG-IP chọn máy chủ. Khi mất phiên, hãy đối chiếu cookie với máy chủ được chọn.",
    en: "In this example, WAF inspects a request before BIG-IP selects a backend. To diagnose a lost session, compare its cookie with the selected backend.",
    stages: [
      [
        ["browser", "Yêu cầu HTTPS", "HTTPS request", "Trong ví dụ này, trình duyệt gửi yêu cầu tiếp theo của một phiên đã đăng nhập.", "In this example the browser sends a follow-up request in a signed-in session."],
      ],
      [
        ["waf", "Cloudflare WAF", "Cloudflare WAF", "Cloudflare kết thúc TLS và kiểm tra yêu cầu. Chỉ yêu cầu được phép mới tới BIG-IP.", "Cloudflare terminates TLS and inspects the request. Only allowed traffic reaches BIG-IP."],
      ],
      [
        ["f5", "Có cookie hợp lệ", "Valid cookie", "BIG-IP đọc cookie duy trì phiên để tìm lại máy chủ đã phục vụ người dùng.", "BIG-IP reads the persistence cookie to identify the previous pool member."],
        ["f5", "Chưa có liên kết", "No binding", "Khi thiếu thông tin duy trì phiên, BIG-IP chọn máy chủ theo chính sách cân bằng tải.", "Without a persistence binding, BIG-IP chooses a member using its balancing policy."],
      ],
      [
        ["origin", "Máy chủ cũ", "Original member", "Máy chủ cũ có thể tìm lại phiên nếu trạng thái vẫn còn trong bộ nhớ cục bộ.", "The original member can recover a session that still exists in local memory."],
        ["origin", "Máy chủ được chọn", "Selected member", "Nếu máy chủ thay đổi, kiểm tra xem các máy có dùng chung kho phiên hay không.", "If the selected member changes, check whether the servers share session storage."],
      ],
      [
        ["browser", "Đối chiếu phiên", "Verify session", "So sánh cookie, máy chủ và phản hồi của hai yêu cầu để khoanh vùng nguyên nhân mất phiên.", "Compare cookies, pool members and both responses to narrow down where the session was lost."],
      ],
    ],
  },
  "xe-bay-sai-gon": {
    vi: "Worker phân phối tệp trò chơi. Three.js dựng thành phố và cập nhật góc nhìn trên thiết bị theo thao tác lái xe.",
    en: "A Worker delivers game files. Three.js renders the city on the device and updates the camera as the player steers.",
    stages: [
      [
        ["workers", "Tải trò chơi", "Load game", "Worker trả mã JavaScript và tài nguyên tĩnh để trình duyệt khởi động trò chơi.", "A Worker serves JavaScript and static assets so the browser can start the game."],
      ],
      [
        ["browser", "Dựng Sài Gòn", "Build the city", "Three.js dựng đường phố, công trình và xe cộ trong không gian ba chiều.", "Three.js builds streets, landmarks and vehicles in a three-dimensional scene."],
        ["user", "Nhận thao tác", "Read controls", "Trình duyệt đọc phím điều khiển hướng bay và tốc độ của xe.", "The browser reads keyboard input for steering and speed."],
      ],
      [
        ["browser", "Cập nhật vị trí", "Update position", "Mỗi khung hình, trò chơi cập nhật vị trí xe trong thành phố theo thao tác lái.", "Each frame updates the vehicle position in the city from the steering input."],
      ],
      [
        ["decision", "Điểm nhiệm vụ", "Check waypoint", "Trò chơi kiểm tra xe đã đến điểm cần đi qua của nhiệm vụ hay chưa.", "The game checks whether the vehicle has reached its mission waypoint."],
        ["custom", "Góc máy", "Camera view", "Camera bám theo xe để giữ hướng di chuyển trong tầm nhìn.", "The camera follows the vehicle to keep the direction of travel in view."],
      ],
      [
        ["browser", "Khung hình mới", "Next frame", "Người chơi thấy cảnh mới cùng tiến độ nhiệm vụ rồi tiếp tục điều khiển xe.", "The player sees the updated scene and mission progress before steering again."],
      ],
    ],
  },
  "thanh-bai": {
    vi: "Sau khi tải trò chơi, người chơi chọn lá bài hoặc phép thuật. Giao diện cập nhật bàn chơi theo diễn biến của lượt.",
    en: "After the game loads, the player chooses a card or spell. The board displays the outcome of the turn.",
    stages: [
      [
        ["workers", "Mở trò chơi", "Load game", "Trình duyệt tải tệp trò chơi và mở màn hình chọn trận đấu.", "The browser loads game files and shows the battle selection screen."],
      ],
      [
        ["browser", "Bàn năm lá", "Five-card hand", "Xem năm lá trên tay và đối thủ của màn hiện tại trước khi chọn nước đi.", "Inspect the five cards and the current opponent before deciding how to play."],
      ],
      [
        ["user", "Đổi bài", "Swap cards", "Chọn lá muốn thay và giữ lại những lá có thể tạo bộ mạnh hơn.", "Mark cards to replace and keep those that could form a stronger hand."],
        ["user", "Dùng phép", "Cast a spell", "Nếu có phép phù hợp, xem hiệu ứng của phép trước khi sử dụng trong lượt.", "If a spell is available, check its effect before using it this turn."],
      ],
      [
        ["custom", "Xử lý lượt", "Resolve turn", "Trò chơi áp dụng lựa chọn và tính kết quả của bộ bài sau thay đổi.", "The game applies the chosen action and evaluates the resulting hand."],
      ],
      [
        ["browser", "Kết quả đấu", "Battle result", "Bàn chơi hiển thị kết quả để bạn quyết định cách đánh ở lượt hoặc màn tiếp theo.", "The board displays the outcome so you can plan the next turn or stage."],
      ],
    ],
  },
  "telegram-cf-assistant": {
    vi: "Tin nhắn từ nhóm được phép đến Worker. Trợ lý dùng ngữ cảnh gần đây để soạn phản hồi cho nhóm.",
    en: "A message from an approved chat reaches the Worker. The agent uses recent context to reply to the chat.",
    stages: [
      [
        ["workers", "Webhook Telegram", "Telegram webhook", "Telegram chuyển tin nhắn mới đến Worker qua webhook của bot.", "Telegram delivers a new chat message to the bot webhook on a Worker."],
      ],
      [
        ["access", "Kiểm tra nhóm", "Chat rules", "Bot chỉ xét nhóm được phép và kiểm tra độ liên quan cùng thời gian chờ giữa các phản hồi.", "The bot checks the approved chat, message relevance and cooldown before replying."],
      ],
      [
        ["agent", "Ngữ cảnh nhóm", "Recent context", "Trợ lý đọc các tin nhắn gần đây để hiểu câu hỏi đang tiếp nối chủ đề nào.", "The agent reads recent messages to understand the topic behind a follow-up question."],
        ["docs", "Hướng dẫn sẵn có", "Checklists", "Trợ lý chọn các bước kiểm tra phù hợp từ hướng dẫn Cloudflare đã chuẩn bị.", "The agent selects relevant steps from curated Cloudflare troubleshooting checklists."],
      ],
      [
        ["ai", "Soạn câu trả lời", "Draft reply", "Workers AI nhận ngữ cảnh và hướng dẫn qua AI Gateway để soạn phản hồi ngắn.", "Workers AI uses context and checklists through AI Gateway to draft a short answer."],
      ],
      [
        ["users", "Trả lời nhóm", "Group reply", "Bot gửi gợi ý về cuộc trò chuyện đã đặt câu hỏi để nhóm cùng kiểm tra.", "The bot sends the suggestion back to the originating chat for the group to verify."],
      ],
    ],
  },
  "samsung-tv-home": {
    vi: "TV mở gói ứng dụng Tizen. Màn hình chính hiển thị các lối tắt để người xem chọn ứng dụng bằng điều khiển.",
    en: "The TV launches a Tizen package. The home screen displays shortcuts for the viewer to select with the remote.",
    stages: [
      [
        ["custom", "Ứng dụng Tizen", "Tizen package", "TV khởi động ứng dụng web từ gói .wgt đã ký và cài trên thiết bị.", "The TV starts the web app from a signed .wgt package installed on the device."],
      ],
      [
        ["browser", "Màn hình nền", "Home screen", "Ứng dụng dựng hình nền, đồng hồ và các lối tắt trên màn hình TV.", "The app draws the wallpaper, clock and app shortcuts on the TV."],
      ],
      [
        ["docs", "Lịch bảy ngày", "Weekly calendar", "Ứng dụng đọc lịch ICS công khai và lọc các sự kiện trong bảy ngày tới.", "The app reads a public ICS calendar and filters events for the next seven days."],
        ["cloud", "Thời tiết", "Weather", "Tiện ích thời tiết lấy thông tin để hiển thị bên cạnh lịch và đồng hồ.", "The weather widget fetches conditions to display alongside the clock and calendar."],
      ],
      [
        ["user", "Điều khiển TV", "Remote control", "Dùng phím điều hướng để chọn một trong năm lối tắt trên màn hình chính.", "Use the directional keys to focus one of five shortcuts on the home screen."],
      ],
      [
        ["custom", "Mở ứng dụng", "Launch app", "Nhấn xác nhận để Tizen mở ứng dụng tương ứng trên TV.", "Press confirm to ask Tizen to launch the selected TV app."],
      ],
    ],
  },
  "vnciv": {
    vi: "Chọn tỉnh và chỉ số để xem dữ liệu tương ứng. Bản đồ tô màu từng địa phương giúp so sánh trực quan.",
    en: "Select a province and indicator to retrieve the matching data. The map shades each locality for comparison.",
    stages: [
      [
        ["user", "Chọn chỉ số", "Pick indicator", "Chọn một tỉnh và chỉ số, chẳng hạn dân số, để so sánh với các tỉnh khác.", "Select a province and an indicator such as population to compare across provinces."],
      ],
      [
        ["workers", "API dữ liệu", "Data API", "API trả dữ liệu tương ứng với chỉ số và phạm vi địa lý đã chọn.", "The API returns data for the selected indicator and geographic coverage."],
      ],
      [
        ["db", "Số liệu tỉnh", "Province values", "Ghép giá trị của từng địa phương với ô tương ứng trên bản đồ 34 tỉnh, thành.", "Match each locality’s value to its cell on the 34-province map."],
        ["docs", "Nguồn và năm", "Source and year", "Kiểm tra năm tham chiếu, đơn vị và định nghĩa chỉ số trong nguồn thống kê.", "Check the reference year, units and indicator definition in the statistical source."],
      ],
      [
        ["browser", "Lớp bản đồ", "Map layer", "Bản đồ tô màu theo thang giá trị. Đọc chú giải trước khi so sánh hai vùng.", "The map shades each cell by value. Read the legend before comparing regions."],
      ],
      [
        ["users", "So sánh và chia sẻ", "Compare and share", "Mở chi tiết từng tỉnh và chia sẻ góc nhìn hiện tại để người khác đối chiếu.", "Open province details and share the current view so others can check the comparison."],
      ],
    ],
  },
  "edge-coverage": {
    vi: "Worker hỏi nhiều trình phân giải DNS công khai rồi trả về các bản ghi để đối chiếu.",
    en: "The Worker queries multiple public DNS resolvers and returns their records for comparison.",
    stages: [
      [
        ["browser", "Tên miền công khai", "Public hostname", "Nhập tên miền công khai cần kiểm tra. Bỏ phần đường dẫn và tham số riêng tư.", "Enter a public hostname and leave out URL paths and private query parameters."],
      ],
      [
        ["dns", "Bản ghi DNS", "DNS records", "Đối chiếu A, AAAA và CNAME mà các trình phân giải công khai trả về.", "Compare A, AAAA and CNAME records from multiple public resolvers."],
        ["docs", "Nhật ký chứng chỉ", "Certificate logs", "Dữ liệu minh bạch chứng chỉ bổ sung tên miền từng xuất hiện trên chứng chỉ công khai.", "Certificate transparency data adds names previously seen on public certificates."],
      ],
      [
        ["workers", "Ghép tín hiệu", "Combine signals", "Worker đối chiếu tên và địa chỉ tìm được với dấu hiệu mạng như ASN và tiêu đề HTTP.", "The Worker compares names and addresses with network signals such as ASN and HTTP headers."],
      ],
      [
        ["decision", "Ước đoán CDN", "Infer CDN", "Nhiều dấu hiệu trùng nhau giúp nhận diện nhà cung cấp. Một bản ghi đơn lẻ có thể gây nhầm.", "Matching signals help identify a provider. A single record can be misleading."],
      ],
      [
        ["browser", "Đọc kết quả", "Inspect evidence", "Xem bằng chứng theo tên miền. Kết quả chỉ phản ánh những gì quan sát được từ bên ngoài.", "Inspect the evidence per hostname. Results reflect only what was publicly observable."],
      ],
    ],
  },
  "onboarding": {
    vi: "Astro dựng nội dung hướng dẫn thành các trang học. Người học chọn chủ đề, xem bài và mở tài liệu gốc.",
    en: "Astro builds tutorials into study pages. Learners browse a topic, preview a lesson and follow the original documentation.",
    stages: [
      [
        ["docs", "Soạn bài", "Lesson content", "Mỗi bài tập trung vào một tác vụ, chẳng hạn cấu hình quy tắc WAF.", "Each lesson covers a task such as configuring a WAF rule."],
      ],
      [
        ["custom", "Dựng bằng Astro", "Astro build", "Astro đóng gói nội dung và thành phần tương tác thành trang học.", "Astro packages the lesson and interactive components into a learning page."],
      ],
      [
        ["pages", "Cloudflare Pages", "Cloudflare Pages", "Người học mở lộ trình phù hợp và chọn một bài từ trang học.", "The learner opens a learning track and selects a lesson on the published site."],
      ],
      [
        ["browser", "Thử cấu hình", "Try a setting", "Trong bài có mô phỏng, thay đổi quy tắc để quan sát yêu cầu mẫu được phép hay bị chặn.", "In an interactive lesson, change a rule to see whether a sample request passes or is blocked."],
        ["docs", "Đọc tài liệu gốc", "Check the docs", "Mở tài liệu được dẫn trong bài để kiểm tra cách từng tùy chọn hoạt động.", "Follow the lesson references to verify how each setting works."],
      ],
      [
        ["user", "Đối chiếu kết quả", "Check the result", "So sánh kết quả mô phỏng với tài liệu trước khi thử trong môi trường thực hành.", "Compare the simulation with the documentation before trying the setting in a lab."],
      ],
    ],
  },
  "cf-ready": {
    vi: "CLI đọc cấu hình trong kho mã và tổng hợp các hạng mục cần kiểm tra trước khi triển khai.",
    en: "The CLI reads repository settings and reports checks to complete before deployment.",
    stages: [
      [
        ["github", "Mã nguồn dự án", "Project files", "Chọn thư mục dự án dự kiến chuyển lên Cloudflare để xem cấu trúc hiện tại.", "Choose the directory of the project you plan to move to Cloudflare."],
      ],
      [
        ["user", "Chạy CLI", "Run the CLI", "Công cụ đọc cấu hình và tệp dự án tại chỗ để nhận diện cách xây dựng ứng dụng.", "The CLI reads local project files and configuration to identify how the app builds."],
      ],
      [
        ["workers", "Tương thích", "Compatibility", "Đối chiếu môi trường chạy và cấu hình triển khai với yêu cầu trên Cloudflare.", "Compare runtime assumptions and deployment settings with Cloudflare requirements."],
        ["docs", "SEO và bảo mật", "SEO and security", "Rà các dấu hiệu như siêu dữ liệu và tiêu đề phản hồi cần giữ khi chuyển nền tảng.", "Check for metadata and response headers that should survive a migration."],
      ],
      [
        ["decision", "Tổng hợp kiểm tra", "Group findings", "Gom phát hiện theo hạng mục để phân biệt lỗi cần sửa với mục cần thử lại.", "Group findings to separate fixes from items that need a follow-up test."],
      ],
      [
        ["docs", "Báo cáo sẵn sàng", "Readiness report", "Dùng báo cáo để lên kế hoạch sửa và kiểm tra sau triển khai. CLI giữ nguyên mã nguồn.", "Use the report to plan fixes and post-deploy smoke tests. Source files remain unchanged."],
      ],
    ],
  },
  "case-helper": {
    vi: "Khi bạn chọn phân tích, trợ lý dùng nội dung được cung cấp để gợi ý bằng chứng và tạo bản nháp yêu cầu hỗ trợ.",
    en: "When you request analysis, the assistant uses the supplied context to suggest evidence and draft a support case.",
    stages: [
      [
        ["browser", "Mô tả sự cố", "Describe incident", "Nêu hành vi mong đợi, lỗi thực tế và thời điểm xảy ra. Loại bỏ thông tin bí mật.", "Describe expected behavior, the observed error and its time. Remove secrets first."],
      ],
      [
        ["workers", "Sắp xếp dữ kiện", "Organize facts", "Trợ lý sắp xếp thông tin theo sự cố để nhận ra phần còn thiếu.", "The assistant organizes the incident details to identify missing evidence."],
      ],
      [
        ["docs", "Dấu vết yêu cầu", "Request evidence", "Đối chiếu tên miền, Ray ID và mốc UTC để tìm cùng một yêu cầu trên các hệ thống.", "Match hostname, Ray ID and UTC time to correlate the same request across systems."],
        ["origin", "Phía máy chủ", "Origin evidence", "Bổ sung mã phản hồi hoặc kết quả kiểm tra máy chủ đã lược bỏ dữ liệu nhạy cảm.", "Add a sanitized response status or origin check to document what the server saw."],
      ],
      [
        ["ai", "Phân tích tùy chọn", "Optional analysis", "Nếu bật phân tích, Workers AI gợi ý những điểm cần làm rõ từ dữ kiện đã nhập.", "If enabled, Workers AI suggests follow-up checks based on the supplied evidence."],
      ],
      [
        ["docs", "Duyệt bản nháp", "Review draft", "Kiểm tra lại nội dung, bổ sung bằng chứng và tự quyết định khi gửi yêu cầu hỗ trợ.", "Verify the draft, attach any missing evidence and decide when to submit the support case."],
      ],
    ],
  },
  "one-man-company": {
    vi: "Người sáng lập mô tả ý tưởng. Hệ thống điều phối công việc và lưu kết quả theo từng dự án trên R2.",
    en: "A founder submits an idea. The coordinator queues tasks and stores each project's output in R2.",
    stages: [
      [
        ["user", "Ý tưởng ban đầu", "Founder brief", "Mô tả người dùng, vấn đề cần giải quyết và tính năng nhỏ nhất có thể thử.", "Describe the user, their problem and the smallest feature worth testing."],
      ],
      [
        ["workers", "Chia việc", "Delegate tasks", "Bộ điều phối chia yêu cầu thành các việc theo vai trò và đưa vào hàng đợi.", "The coordinator divides the brief into role-specific jobs and queues the work."],
      ],
      [
        ["agent", "Góc nhìn sản phẩm", "Product review", "Tác nhân sản phẩm xác định nhu cầu chính và giới hạn phạm vi bản thử.", "A product agent identifies the core need and narrows the prototype scope."],
        ["agent", "Góc nhìn kỹ thuật", "Technical review", "Tác nhân kỹ thuật đề xuất cách triển khai và các phụ thuộc cần xử lý.", "An engineering agent outlines implementation steps and dependencies."],
      ],
      [
        ["r2", "Tài liệu dự án", "Project artifacts", "Kết quả từng vai trò được lưu thành tài liệu Markdown riêng của dự án trên R2.", "Role outputs are saved as private Markdown artifacts for the project in R2."],
      ],
      [
        ["custom", "Bản thử đầu tiên", "First prototype", "Người sáng lập chọn phạm vi từ tài liệu rồi chuyển yêu cầu cho tác nhân lập trình dựng bản thử.", "The founder chooses a scope from the documents and hands it to a coding agent to build a prototype."],
      ],
    ],
  },
  "oclaunch": {
    vi: "Thông tin sản phẩm được xử lý qua API. Trang khám phá hiển thị các bản phát hành công khai.",
    en: "The API processes product details. The discovery page displays public releases.",
    stages: [
      [
        ["user", "Đăng nhập", "Sign in", "Người làm sản phẩm xác thực bằng passkey trước khi gửi bản giới thiệu.", "The maker authenticates with a passkey before submitting a launch."],
      ],
      [
        ["workers", "API đăng sản phẩm", "Launch API", "API Hono tiếp nhận tên, mô tả, liên kết sản phẩm và tài nguyên giới thiệu.", "The Hono API accepts the product name, description, link and promotional assets."],
      ],
      [
        ["d1", "Hồ sơ trên D1", "D1 record", "D1 giữ thông tin sản phẩm và trạng thái xét duyệt để xác định bản nào được hiển thị.", "D1 holds product details and review status to determine what can be listed."],
        ["r2", "Tài nguyên R2", "R2 assets", "Tệp giới thiệu nằm trong kho đối tượng để trang sản phẩm có thể tải riêng.", "Launch assets live in object storage so the product page can load them separately."],
      ],
      [
        ["decision", "Duyệt nội dung", "Human review", "Người duyệt kiểm tra thông tin và tài nguyên trước khi cho phép xuất hiện công khai.", "A reviewer checks the listing and its assets before allowing publication."],
      ],
      [
        ["users", "Khám phá", "Discovery", "Người đọc mở trang sản phẩm đã duyệt, dùng thử và gửi phản hồi cho tác giả.", "Visitors open an approved listing, try the product and leave feedback for its maker."],
      ],
    ],
  },
  "hr-platform": {
    vi: "Nhân viên chọn phiếu lương. Dịch vụ kiểm tra quyền trước khi trả về tài liệu từ kho lưu trữ riêng.",
    en: "An employee selects a payslip. The service checks permissions before returning the file from private storage.",
    stages: [
      [
        ["browser", "Chọn kỳ lương", "Select pay period", "Nhân viên chọn tháng cần xem trong cổng nội bộ để yêu cầu đúng phiếu lương.", "An employee selects a month in the internal portal to request the right payslip."],
      ],
      [
        ["access", "Danh tính và vai trò", "Identity and role", "API xác định tài khoản đang đăng nhập và quyền được cấp cho vai trò đó.", "The API identifies the signed-in account and the permissions assigned to its role."],
        ["d1", "Hồ sơ phiếu lương", "Payslip record", "D1 cung cấp thông tin về kỳ lương và chủ sở hữu phiếu được yêu cầu.", "D1 provides the period and owner of the requested payslip record."],
      ],
      [
        ["decision", "Đối chiếu quyền", "Authorize access", "Dịch vụ so khớp người yêu cầu với quyền xem hồ sơ. Nếu không đủ quyền, luồng dừng tại đây.", "The service checks access to this record. A denied request stops here."],
      ],
      [
        ["r2", "Kho PDF riêng", "Private PDF store", "Sau khi được phép, dịch vụ lấy đúng tệp PDF tương ứng từ R2 riêng tư.", "After authorization the service retrieves the corresponding PDF from private R2 storage."],
      ],
      [
        ["browser", "Xem phiếu lương", "View payslip", "Nhân viên mở tài liệu của kỳ đã chọn trong phiên làm việc của mình.", "The employee opens the selected period’s document in their own session."],
      ],
    ],
  },
  "bhxh": {
    vi: "Người dùng đặt câu hỏi về bảo hiểm xã hội và nhận câu trả lời kèm nguồn để tự đối chiếu.",
    en: "A visitor asks a social insurance question and receives an answer with references to check.",
    stages: [
      [
        ["browser", "Câu hỏi BHXH", "Insurance question", "Đặt câu hỏi về một thủ tục và nêu tình huống chung, tránh đưa mã định danh cá nhân.", "Ask about a procedure using general circumstances and omit personal identifiers."],
      ],
      [
        ["workers", "Xác định chủ đề", "Identify topic", "Trợ lý xác định nhóm thủ tục để thu hẹp phạm vi tra cứu.", "The assistant identifies the relevant procedure to narrow the search."],
      ],
      [
        ["docs", "Tra tài liệu", "Find sources", "Đối chiếu nội dung câu hỏi với tài liệu chính thức đã chọn cho chủ đề đó.", "Match the question to curated official material for that topic."],
      ],
      [
        ["decision", "Đủ căn cứ", "Clear match", "Khi có căn cứ phù hợp, trợ lý diễn giải các bước theo tình huống đã nêu.", "With a clear source match, the assistant explains the relevant steps."],
        ["decision", "Còn thiếu dữ kiện", "Missing facts", "Nếu trường hợp chưa rõ, trợ lý chỉ ra phần cần xác minh thêm.", "If the case is ambiguous, the assistant identifies what still needs verification."],
      ],
      [
        ["browser", "Đọc nguồn gốc", "Read reference", "Mở tài liệu được dẫn để kiểm tra điều kiện và phạm vi áp dụng của câu trả lời.", "Open the source to verify the conditions and scope behind the answer."],
        ["users", "Trao đổi với HR", "Ask HR", "Mang điểm còn thiếu đến bộ phận nhân sự để kiểm tra hồ sơ cụ thể.", "Take the unresolved question to HR for a case-specific review."],
      ],
    ],
  },
  "pulsewatch": {
    vi: "Bộ theo dõi tìm bài viết liên quan. Hàng đợi xử lý từng nguồn trước khi AI phân tích sắc thái và hiển thị kết quả.",
    en: "A monitor finds relevant mentions. A queue processes sources before AI evaluates sentiment for the dashboard.",
    stages: [
      [
        ["user", "Điều kiện theo dõi", "Monitor query", "Kết hợp từ khóa cần tìm và từ khóa loại trừ để giới hạn chủ đề theo dõi.", "Combine required and excluded keywords to narrow the topic being monitored."],
      ],
      [
        ["queues", "Thu thập theo lịch", "Scheduled queue", "Tác vụ định kỳ tìm liên kết mới và xếp từng trang vào hàng đợi xử lý.", "A scheduled job discovers new links and queues each page for processing."],
      ],
      [
        ["workers", "Đọc trực tiếp", "Direct fetch", "Worker lấy nội dung bài viết trực tiếp khi trang đã có văn bản trong HTML.", "The Worker reads article text directly when it is present in the HTML."],
        ["browser", "Dựng trang động", "Browser fallback", "Với trang cần JavaScript, Browser Run có thể dựng trang để lấy phần nội dung còn thiếu.", "For pages requiring JavaScript, Browser Run can render missing content."],
      ],
      [
        ["ai", "Lọc và phân tích", "Filter and classify", "Bản gốc được lưu trên R2. Hệ thống lọc độ liên quan rồi dùng Workers AI phân tích sắc thái.", "R2 stores the original. The system checks relevance before Workers AI classifies sentiment."],
      ],
      [
        ["browser", "Theo dõi phản hồi", "Review mentions", "Xem bài liên quan trên bảng theo dõi và mở bài gốc để xác minh cảnh báo tiêu cực.", "Review mentions on the dashboard and open the source to verify a negative alert."],
      ],
    ],
  },
  "pitchintel": {
    vi: "Tác vụ định kỳ đồng bộ lịch thi đấu. Trang trận đấu hiển thị dữ liệu đã kiểm tra và giữ riêng dự báo trước giờ bóng lăn.",
    en: "A scheduled job syncs fixtures. Match pages show checked data and keep pre-match predictions separate from results.",
    stages: [
      [
        ["schedule", "Lịch đồng bộ", "Sync schedule", "Worker chạy định kỳ để tìm các trận sắp diễn ra hoặc đang thi đấu.", "A scheduled Worker identifies upcoming matches and games already in progress."],
      ],
      [
        ["workers", "Ghép đúng trận", "Match fixtures", "Đối chiếu giải đấu, hai đội và thời gian bóng lăn để ghép dữ liệu với đúng trận.", "Match competition, teams and kickoff time to the right fixture."],
      ],
      [
        ["docs", "Trước giờ đấu", "Before kickoff", "Dữ liệu có trước trận được dùng để lập dự báo theo thông tin tại thời điểm đó.", "Information available before kickoff forms the basis for the prediction."],
        ["cloud", "Khi bóng lăn", "Live feed", "Khi trận bắt đầu, thu nhận tỉ số và diễn biến mới để cập nhật kết quả.", "Once play starts, collect the score and match events for live updates."],
      ],
      [
        ["d1", "Chốt dự báo", "Freeze prediction", "Giữ bản dự báo trước trận để có thể đối chiếu sau khi biết kết quả.", "Preserve the pre-match snapshot for comparison when the outcome is known."],
        ["d1", "Cập nhật tỉ số", "Update score", "Ghi diễn biến vào dữ liệu trận đấu riêng, giữ nguyên bản dự báo đã chốt.", "Write live events to a separate match record and preserve the original prediction."],
      ],
      [
        ["browser", "Trang trận đấu", "Match page", "Đọc dự báo ban đầu cạnh tỉ số thực tế để biết nhận định nào đã đúng.", "Compare the original forecast with the actual score to evaluate the prediction."],
      ],
    ],
  },
  "poker-faces": {
    vi: "Mỗi phòng có một Durable Object duy trì trạng thái bàn và đồng bộ thay đổi qua WebSocket.",
    en: "A Durable Object maintains each room's table state and synchronizes changes over WebSockets.",
    stages: [
      [
        ["browser", "Xin vào phòng", "Join room", "Người chơi mở phòng từ trình duyệt và gửi yêu cầu tham gia bàn.", "A player opens a room in the browser and asks to join the table."],
      ],
      [
        ["workers", "Duyệt người chơi", "Admit player", "Chủ phòng duyệt yêu cầu để người chơi được tham gia ván cùng nhóm.", "The host approves the request so the player can take a seat with the group."],
      ],
      [
        ["net", "Kết nối WebSocket", "WebSocket link", "Trình duyệt gửi thao tác theo lượt qua kết nối mở tới phòng chơi.", "The browser sends turn actions over an open connection to the room."],
      ],
      [
        ["do", "Trạng thái bàn", "Table state", "Một Durable Object cho mỗi phòng xử lý lượt và cập nhật trạng thái chung của bàn.", "One Durable Object per room processes actions and updates the authoritative table state."],
      ],
      [
        ["users", "Đồng bộ màn hình", "Sync players", "Phòng chuyển thay đổi qua WebSocket để các màn hình theo kịp lượt hiện tại.", "The room pushes updates over WebSockets to keep each screen in sync with the turn."],
        ["d1", "Lịch sử ván", "Hand history", "Khi ván kết thúc, bản tóm tắt được ghi vào D1 để tra cứu lại.", "When a hand ends, a summary is stored in D1 for later review."],
      ],
    ],
  },
  "vn-market": {
    vi: "Worker lấy tin từ các nguồn đã chọn. Bản tóm tắt cùng đường dẫn bài gốc được đưa vào bản tin.",
    en: "The Worker collects selected feeds. The briefing presents summaries alongside links to original articles.",
    stages: [
      [
        ["schedule", "Mỗi năm phút", "Every five minutes", "Lịch trên Worker khởi động đợt kiểm tra tin thị trường từ các nguồn đã chọn.", "A Worker schedule starts a check for market news from selected sources."],
      ],
      [
        ["docs", "Nguồn RSS", "RSS feeds", "Với nguồn có RSS, đọc từng mục tin để lấy tiêu đề và đường dẫn gốc.", "For RSS sources, read each entry to obtain its title and original link."],
        ["browser", "Trang tin HTML", "HTML pages", "Với nguồn HTML được hỗ trợ, đọc phần nội dung bài viết từ trang tin.", "For supported HTML sources, extract article text from the publication page."],
      ],
      [
        ["ai", "Tóm lược tin", "Summarize", "Workers AI rút gọn nội dung thành các ý chính để người đọc xem nhanh.", "Workers AI condenses the article into key points for quick reading."],
      ],
      [
        ["d1", "Lưu và phân phối", "Store and serve", "D1 lưu nội dung đã xử lý. KV giúp phục vụ nhanh dữ liệu thường được đọc.", "D1 stores processed articles. KV helps serve frequently requested data."],
      ],
      [
        ["browser", "Đọc bản tin", "Read briefing", "Mở bản tin, chọn mục quan tâm rồi theo liên kết để xem ngữ cảnh đầy đủ từ nguồn gốc.", "Scan the briefing and open an item’s source link to read it in full context."],
      ],
    ],
  },
  "pregnancy-meal": {
    vi: "Chọn giai đoạn và khẩu vị. Ứng dụng hiển thị thực đơn bảy ngày và danh sách nguyên liệu cần mua.",
    en: "Select a stage and cuisine. The app presents seven days of meals and the corresponding shopping list.",
    stages: [
      [
        ["browser", "Tạo thực đơn", "Start a plan", "Mở trình lập thực đơn và chọn các tùy chọn phù hợp với gia đình.", "Open the meal planner and choose settings that fit your household."],
      ],
      [
        ["workers", "Trang lập thực đơn", "Planner page", "Worker phục vụ giao diện Next.js để bạn lần lượt thiết lập các tiêu chí cho tuần mới.", "The Worker serves the Next.js planner where you set preferences for the coming week."],
      ],
      [
        ["user", "Giai đoạn", "Current stage", "Chọn giai đoạn mang thai hoặc sau sinh để xác định nhóm thực đơn phù hợp.", "Select a pregnancy or postpartum stage to set the meal plan context."],
        ["docs", "Khẩu vị", "Food preferences", "Chọn phong cách ẩm thực và yêu cầu về nguyên liệu để thu hẹp danh sách món.", "Choose a cuisine and ingredient preferences to narrow the meal selection."],
      ],
      [
        ["custom", "Bảy ngày ăn", "Seven-day plan", "Ứng dụng ghép món theo ngày. Bạn có thể xem lại từng bữa trước khi đi chợ.", "The app assembles a daily menu. Review the meals for the week before shopping."],
      ],
      [
        ["browser", "Xem dưỡng chất", "Nutrient view", "Xem ước tính từ dữ liệu nguyên liệu và kiểm tra những mục còn thiếu thông tin.", "Review estimates derived from ingredient data and check for missing information."],
        ["docs", "Danh sách mua", "Shopping list", "Gom nguyên liệu từ các món đã chọn thành danh sách cần mua trong tuần.", "Collect ingredients from the selected meals into a weekly shopping list."],
      ],
    ],
  },
  "vivaage": {
    vi: "Trợ lý tìm nội dung liên quan trong thư viện để soạn câu trả lời kèm tài liệu tham khảo.",
    en: "The assistant retrieves relevant library content to compose an answer with references.",
    stages: [
      [
        ["user", "Mục tiêu 30 ngày", "30-day goal", "Chọn thói quen muốn xây dựng và đặt câu hỏi gắn với mục tiêu của tháng.", "Choose a habit and ask a question tied to your goal for the month."],
      ],
      [
        ["workers", "Ngữ cảnh cá nhân", "Personal context", "Ứng dụng dùng thông tin hồ sơ và mục tiêu đã chọn để hiểu câu hỏi.", "The app uses profile information and the selected goal to interpret the question."],
        ["search", "Tìm tài liệu", "Find material", "AI Search tìm đoạn liên quan trong thư viện tài liệu lưu trên R2.", "AI Search finds relevant passages in the source library stored in R2."],
      ],
      [
        ["ai", "Soạn gợi ý", "Draft suggestions", "Workers AI kết hợp ngữ cảnh và đoạn trích để diễn giải gợi ý theo câu hỏi.", "Workers AI combines the goal and retrieved passages to draft a relevant suggestion."],
      ],
      [
        ["docs", "Đối chiếu nguồn", "Check sources", "Mở trích dẫn kèm câu trả lời để xem nội dung và giới hạn của tài liệu gốc.", "Open the references to inspect the source material and its limitations."],
      ],
      [
        ["browser", "Theo dõi mục tiêu", "Track goal", "Chọn việc phù hợp và quay lại mục tiêu tháng để theo dõi quá trình thực hiện.", "Pick a suitable action and return to the monthly goal to track progress."],
      ],
    ],
  },
  "insights": {
    vi: "Bản tin tiếng Việt tóm lược nội dung công nghệ và dẫn người đọc đến bài gốc để tìm hiểu thêm.",
    en: "Vietnamese summaries introduce technology news and link readers to the original reporting.",
    stages: [
      [
        ["docs", "Bài viết gốc", "Original article", "Bắt đầu từ một bài viết công nghệ có đường dẫn tới nguồn xuất bản.", "Start with a technology article linked to its original publication."],
      ],
      [
        ["custom", "Chọn chủ đề", "Select topic", "Xác định thay đổi chính và nhóm độc giả có thể cần thông tin này.", "Identify the main change and the audience that might need to know about it."],
      ],
      [
        ["model", "Tóm tắt tiếng Việt", "Vietnamese digest", "AI hỗ trợ rút gọn ý chính và giải thích thuật ngữ cho người đọc tiếng Việt.", "AI helps condense key points and explain terms for Vietnamese readers."],
        ["docs", "Giữ liên kết gốc", "Keep attribution", "Giữ đường dẫn nguồn bên cạnh nội dung để có thể kiểm tra phát biểu trong bản tin.", "Keep the original link with the story so that readers can check its claims."],
      ],
      [
        ["browser", "Xuất bản tin", "Publish digest", "Trang tin ghép phần tóm tắt và nguồn vào cùng một mục theo chủ đề.", "The site presents the summary and source together under the relevant topic."],
      ],
      [
        ["user", "Đọc và đối chiếu", "Read and verify", "Mở bài gốc khi cần chi tiết và dẫn lại đoạn liên quan nếu muốn góp ý sửa tin.", "Open the source for details and cite the relevant passage when suggesting a correction."],
      ],
    ],
  },
  "firetrace": {
    vi: "Bản đồ tải dữ liệu điểm nhiệt theo khu vực. Một điểm nhiệt vệ tinh chưa đủ để xác nhận có cháy rừng.",
    en: "The map loads hotspot data for the area. A satellite hotspot alone does not confirm a wildfire.",
    stages: [
      [
        ["cloud", "NASA FIRMS", "NASA FIRMS", "Dữ liệu vệ tinh cung cấp tọa độ và thời gian ghi nhận bất thường nhiệt.", "Satellite observations provide a location and time for each thermal anomaly."],
        ["docs", "Nguồn PCCCR", "PCCCR feed", "Nguồn theo dõi cháy rừng trong nước bổ sung các điểm cần đối chiếu theo khu vực.", "The domestic forest fire monitoring feed adds observations for regional comparison."],
      ],
      [
        ["workers", "Đối chiếu điểm", "Match detections", "So vị trí và thời gian để tránh đếm hai lần cùng một điểm trong một lượt vệ tinh bay qua.", "Compare location and time to avoid counting the same detection twice in one satellite pass."],
      ],
      [
        ["r2", "Dữ liệu bản đồ", "Map data", "Lưu dữ liệu đã xử lý trên R2 để nhiều lượt xem có thể dùng chung kết quả.", "Store processed map data in R2 so multiple viewers can use the same result."],
      ],
      [
        ["cdn", "Worker và bộ nhớ đệm", "Worker and cache", "Worker phục vụ dữ liệu từ bộ nhớ đệm khi có, hoặc đọc lại bản đã lưu trên R2.", "The Worker serves cached data when available and otherwise reads the stored copy from R2."],
      ],
      [
        ["browser", "Bản đồ khu vực", "Regional map", "Xem điểm nhiệt trong tương quan với địa giới, đường và khu dân cư trên bản đồ.", "View detections in relation to boundaries, roads and nearby settlements on the map."],
        ["user", "Chi tiết điểm nhiệt", "Detection details", "Chọn điểm để xem thời gian và nguồn quan sát. Cần xác minh thực địa để kết luận có cháy.", "Select a point to inspect observation time and source. A fire still requires independent confirmation."],
      ],
    ],
  },
  "ancu": {
    vi: "Chọn dự án để xem dữ liệu nhà ở, so sánh mặt bằng và không gian theo tiêu chí của bạn.",
    en: "Select a development to explore property data and compare floor plans against your priorities.",
    stages: [
      [
        ["browser", "Chọn căn nhà", "Select a home", "Mở dự án và chọn loại căn muốn xem để bắt đầu từ đúng mặt bằng.", "Open a property project and select a unit type to load the matching layout."],
      ],
      [
        ["d1", "Hồ sơ căn", "Unit record", "Dữ liệu dự án trên D1 liên kết căn đã chọn với tài liệu mặt bằng tương ứng.", "Project data in D1 links the selected unit to its floor plan document."],
      ],
      [
        ["docs", "Mặt bằng gốc", "Canonical plan", "FloorPlanDocument lưu hình học và thông tin phòng để hai cách xem cùng dựa vào một bản.", "FloorPlanDocument holds geometry and room data so both views use the same plan."],
      ],
      [
        ["browser", "Bản vẽ 2D", "2D floor plan", "Đọc bố cục phòng, lối đi và kích thước thể hiện trên mặt bằng phẳng.", "Read the room layout, circulation and available dimensions in the flat view."],
        ["r2", "Mô hình 3D", "3D model", "Mô hình GLB dựng từ mặt bằng giúp người xem hình dung không gian theo chiều sâu.", "A GLB model derived from the plan gives a sense of depth and spatial relationships."],
      ],
      [
        ["user", "So sánh phương án", "Compare layouts", "Đối chiếu hai cách xem và kiểm tra lại các kích thước ước tính trước khi chọn phương án.", "Compare both views and verify estimated dimensions before choosing a layout."],
      ],
    ],
  },
};
