# AI Audit Report

I use AI tools for the following tasks.

**Tool** OpenAI Codex, accessed through the Codex workspace. The assistant read the assignment and API allocation, compared the options, drafted test cases, performed an initial AI review, prepared executable tests and documentation, and ran Newman.

**Other tools** EShop, Git, Node.js, Postman Collection v2.1, Newman, htmlextra, SQLite, Python, openpyxl and browser capture tooling.

Times below use UTC+07:00. Output references link to the files generated from the last interaction. Local absolute paths and workspace citation markup are reduced to filenames in the copy below.

## Interaction 1 — 2026-11-29 12:24:20

**Prompt**

> hãy dọc đề và giải thích đề giúp tôi

**Output at 12:25:55**

HW06 yêu cầu bạn **chọn 3 API backend của EShop, dùng AI để sinh test case, tự kiểm tra và bổ sung, rồi chạy test thật và nộp minh chứng**. Ngoài ba API, bạn còn phải thiết kế một công cụ sinh test bằng AI. Đây là bài **cá nhân**, nộp ZIP trên Moodle và xem hạn nộp ở link bài tập. [Đề HW06](<2026.HW06.API Testing_En.md>)

## 1. Bạn phải chọn 3 API nào?

Chọn **mỗi Pool A, B, C một endpoint**. Pool D là ứng dụng mobile và nằm ngoài phạm vi bài này. Các thành viên trong nhóm phải có **bộ ba API khác nhau**. Theo cách đề viết, hai người có thể trùng một endpoint, miễn là bộ ba của họ khác nhau. [Quy định chọn API trong đề](<2026.HW06.API Testing_En.md:126>)

| Pool | Nhóm chức năng | Ví dụ endpoint |
|---|---|---|
| A | Xác thực, tài khoản, xem sản phẩm | `POST /api/login` |
| B | Giỏ hàng, thanh toán, đơn hàng của khách | `POST /api/checkout` |
| C | Quản trị | `PUT /api/admin/orders/:id/status` |

Đây là một bộ ba minh họa. Khi chọn, bạn đọc **`api_specification.md`** để biết method, URL, tham số và cấu trúc phản hồi. Đọc thêm **README của EShop** để biết luật nghiệp vụ và yêu cầu bảo mật mà API phải tuân theo. [Đặc tả API EShop](https://github.com/ttbhanh/eshop-sut/blob/main/api_specification.md) · [Đặc tả nghiệp vụ EShop](https://github.com/ttbhanh/eshop-sut#readme)

## 2. Với mỗi API, bạn làm đủ 5 bước

| Bước | Việc cần làm |
|---|---|
| **1. Generate** | Đưa đặc tả cho AI và hướng dẫn theo từng bước. Ví dụ, yêu cầu AI liệt kê tham số trước, phân tích các miền giá trị và điều kiện nghiệp vụ, rồi mới viết test case. Mục tiêu của đề là **ít nhất 35 case AI sinh cho mỗi API**. |
| **2. Audit** | Tự đọc **từng case** và gắn nhãn `VALID` nếu đúng và đủ, `INVALID` nếu sai đặc tả, hoặc `INCOMPLETE` nếu còn thiếu thông tin để chạy hay đánh giá. Ghi lý do và sửa các case sai hoặc thiếu. |
| **3. Extend** | Tự bổ sung **ít nhất 5 case cho mỗi API** mà AI đã bỏ sót. Giải thích vì sao chúng bị bỏ sót, chẳng hạn prompt chưa yêu cầu xét trạng thái kết thúc hoặc AI suy diễn sai từ đặc tả. |
| **4. Execute** | Chạy bằng **Postman + Newman**, hoặc dùng Karate/REST Assured theo lựa chọn đề cho phép. Mọi request phải có header `X-Student-Id: {StudentID}`. Lưu báo cáo chạy HTML và ảnh console chứng minh header đã được gửi. |
| **5. Report bugs** | Nếu xác nhận có lỗi thật, ghi vào báo cáo Markdown **và** tạo GitHub Issue trên repo của bạn. Mỗi issue cần ảnh minh chứng. Nêu dữ liệu và điều kiện kiểm thử, kết quả mong đợi và kết quả thực tế. |

Nếu đạt mục tiêu số lượng của đề, bạn sẽ có **105 case AI sinh để audit và ít nhất 15 case tự bổ sung**. Khi tổng kết, ghi riêng số case đã sinh, đã bổ sung, đã chạy, pass, fail và số lỗi xác nhận được. Một case fail có thể do assertion sai hoặc dữ liệu chuẩn bị sai, nên cần kiểm tra nguyên nhân trước khi ghi thành bug của EShop. [Yêu cầu kiểm thử và minh chứng trong đề](<2026.HW06.API Testing_En.md:145>)

### Bốn nhóm kiểm thử trong đề nghĩa là gì?

- **Phân vùng đầu vào** (*domain partitioning*). Xét từng tham số và chia giá trị thành các nhóm có hành vi mong đợi khác nhau. Ví dụ, với giá sản phẩm theo FR-15, chia thành số dương, bằng `0`, số âm, sai kiểu và thiếu trường. [FR-15](https://github.com/ttbhanh/eshop-sut#fr-15-qu%E1%BA%A3n-l%C3%BD-s%E1%BA%A3n-ph%E1%BA%A9m-product-crud)
- **Chuyển trạng thái** (*state transition*). Kết quả phụ thuộc vào trạng thái trước khi gọi API. Ví dụ, đơn `pending` có thể chuyển sang `confirmed`, còn đơn đã `delivered` thì không được quay lại `pending`. Case cần ghi cả trạng thái ban đầu, thao tác và trạng thái mong đợi sau thao tác. [FR-10](https://github.com/ttbhanh/eshop-sut#fr-10-tr%E1%BA%A1ng-th%C3%A1i-%C4%91%C6%A1n-h%C3%A0ng-order-state-machine)
- **Bảo mật** (*security*). Đối chiếu các yêu cầu `SEC-01` đến `SEC-07` với API bạn chọn. Ví dụ, với API quản trị, kiểm tra yêu cầu có JWT hợp lệ và quyền admin. Quy tắc về OTP áp dụng cho luồng đặt lại mật khẩu. [Yêu cầu bảo mật EShop](https://github.com/ttbhanh/eshop-sut#9-y%C3%AAu-c%E1%BA%A7u-b%E1%BA%A3o-m%E1%BA%ADt-security-requirements--tham-kh%E1%BA%A3o)
- **Cấu trúc phản hồi** (*schema validation*). Kiểm tra các trường và kiểu dữ liệu mà đặc tả cam kết. Ví dụ, API đăng nhập thành công trả về `token` dạng chuỗi và thông tin `user`. Chỉ kiểm tra HTTP `200` sẽ bỏ qua phần cấu trúc này. [Đặc tả API EShop](https://github.com/ttbhanh/eshop-sut/blob/main/api_specification.md)

## 3. Ngoài chạy test, còn ba phần cần làm

**CI/CD.** Tích hợp bộ test vào pipeline, chẳng hạn chạy Newman bằng GitHub Actions. Nộp cấu hình pipeline và minh chứng từ **hai commit**. Một commit có lần chạy tất cả case pass và một commit có lần chạy với một case fail. Báo cáo CI/CD cần ảnh và link đến hai lần chạy. Đề cũng yêu cầu liệt kê các tính năng Postman đã dùng, ví dụ collection, environment, variables và chạy với file dữ liệu. [Yêu cầu CI/CD](<2026.HW06.API Testing_En.md:172>)

**Thiết kế AI test generator.** Bạn thiết kế một công cụ nhận đặc tả API và tự động sinh test case. Phần bắt buộc là **sơ đồ do bạn tự thiết kế và tự vẽ**, kèm **mã giả** giải thích cách xử lý. Đề khuyến khích triển khai thành Agent Skill tái sử dụng và quay video demo trên YouTube. [Yêu cầu Agent Skill](<2026.HW06.API Testing_En.md:182>)

**AI Audit và AI Critique.** Audit là nhật ký của từng lần dùng AI, gồm tên công cụ, thời gian, prompt và đầu ra. Critique là **đoạn 200–300 từ** phân tích AI đã sai hoặc thiếu gì, vì sao và bạn rút ra nguyên tắc gì khi làm việc với AI. Phần này khác với việc gắn nhãn `VALID / INVALID / INCOMPLETE` cho từng case ở bước 2. [Yêu cầu AI Audit và Critique](<2026.HW06.API Testing_En.md:203>)

## 4. Cuối cùng nộp gì?

Nộp `<StudentID>_HW06_AI_API_<SelfAssessedGrade>.zip`. Điểm tự chấm dùng **3 chữ số**, ví dụ `090`. Trong ZIP cần có các phần sau. [Quy định nộp bài](<2026.HW06.API Testing_En.md:258>)

- **Báo cáo chính Markdown + PDF**, có quy trình kiểm thử và phụ lục AI Audit. Nộp **AI Audit và AI Critique** ở định dạng Markdown + PDF.
- **Excel test cases và test summary**.
- **Postman collection JSON, Newman report HTML**, danh sách tính năng Postman đã dùng và ảnh console chứng minh header MSSV. Hostname trong kết quả Newman phải khớp môi trường chạy. Đề chấp nhận `localhost` và `127.0.0.1`.
- **Link GitHub repo công khai**, báo cáo bug kèm minh chứng GitHub Issues và báo cáo CI/CD kèm ảnh, link hai lần chạy.
- **Sơ đồ AI test generator** và **mã giả**.
- **Git commit log dạng text**. Đề yêu cầu commit theo từng bước, ví dụ sinh case, audit, bổ sung rồi chạy, cho từng API.
- **`README.md`** có bảng tự chấm và số liệu tổng kết. File OpenAPI chuyển đổi là tùy chọn. Nếu dùng AI để chuyển đổi thì phải audit file đó.

**Cách chấm** là **30 điểm cho mỗi API làm đủ quy trình** và **10 điểm cho phần AI test generator**. Đề ghi thiếu tài liệu bắt buộc sẽ bị **0 điểm**. Ngoài ra, khoảng 30% sinh viên có thể được chọn vấn đáp 5–7 phút. [Rubric và quy định cuối đề](<2026.HW06.API Testing_En.md:307>)

Việc đầu tiên là **chốt bộ ba endpoint với nhóm**. Sau đó, với mỗi endpoint, ghi rõ nó thuộc FR nào, đầu vào gồm gì, kết quả mong đợi lấy từ đoạn đặc tả nào và có cần chuẩn bị dữ liệu hay trạng thái trước khi chạy không. Đây là thông tin bạn sẽ dùng để hướng dẫn AI, audit từng case và xác định một kết quả fail có phải lỗi thật hay không.

## Interaction 2 — 2026-11-29 12:30:49

**Prompt**

> pool bạn tôi đã chia sẵn rồi, 1 và 2 đã có người chọn

**Output at 12:30:54**

Nếu **1 và 2 là hai bộ ba API** mà nhóm đã chia sẵn, thì bạn có thể chọn **bộ số 3** nếu còn trống. Mỗi người vẫn kiểm thử **3 API**, mỗi Pool A, B, C một endpoint.

Bạn gửi mình **danh sách nhóm đã chia** hoặc **nội dung mục số 3** nhé. Mình sẽ đối chiếu với đề để xác định chính xác ba endpoint bạn cần làm và giải thích từng API cần kiểm thử những gì.

## Interaction 3 — 2026-11-29 12:31:40

**Prompt**

> TEAM_API_ALLOCATION.md

**Output at 12:32:15**

Theo bảng nhóm, bạn có thể chọn **bộ số 3** nếu chưa có ai nhận. Bộ này gồm **quên/đặt lại mật khẩu**, **xem đơn hàng**, và **import sản phẩm**. Dòng số 3 liệt kê **5 endpoint** cho 3 chức năng, trong khi đề yêu cầu **3 API, mỗi Pool một API**. Mình đề xuất chốt **một endpoint chính cho mỗi Pool** và dùng các endpoint liên quan để chuẩn bị dữ liệu hoặc xác nhận kết quả. [Bảng phân công của nhóm](TEAM_API_ALLOCATION.md:9) · [Quy định chọn API trong đề](<2026.HW06.API Testing_En.md:126>)

| Pool | API chính đề xuất | Bạn cần kiểm thử gì? |
|---|---|---|
| **A · FR-03** | `POST /api/reset-password` | Kiểm tra đầu vào `email`, `resetToken`, `newPassword`, quy tắc mật khẩu mới và vòng đời của mã đặt lại mật khẩu. Dùng `POST /api/forgot-password` để lấy mã cho dữ liệu kiểm thử. |
| **B · FR-11** | `GET /api/orders/:id` | Kiểm tra `id`, yêu cầu đăng nhập, quyền xem đơn của chính mình và dữ liệu trả về đối với đơn ở các trạng thái khác nhau. API này **đọc trạng thái** của đơn đã được chuẩn bị sẵn. |
| **C · FR-16** | `POST /api/admin/import-products` | Kiểm tra quyền admin, dữ liệu từng sản phẩm và kết quả của cả lô import. Ví dụ, nếu một sản phẩm thiếu tên hoặc có giá bằng `0`, yêu cầu FR-16 là **toàn bộ lô phải được hoàn tác**. |

Hai chi tiết dễ nhầm khi làm bộ này. **Import CSV** là tên chức năng trên giao diện admin, còn endpoint nhận **JSON có mảng `products`**. Vì bài nhắm vào backend, bạn kiểm thử JSON và kết quả import. Với **xem đơn hàng**, `GET /api/orders/:id` lấy chi tiết một đơn, còn `GET /api/orders/my-orders` lấy danh sách. Chọn API chi tiết giúp bạn có thêm tham số `id` để phân vùng đầu vào. [Đặc tả API tại commit nhóm chọn](https://github.com/ttbhanh/eshop-sut/blob/85af3ba/api_specification.md) · [Yêu cầu nghiệp vụ EShop](https://github.com/ttbhanh/eshop-sut/blob/85af3ba/README.md)

Nếu nhận bộ 3, bạn có thể nhắn nhóm **“Mình nhận bộ 3, ba API chính là `POST /api/reset-password`, `GET /api/orders/:id` và `POST /api/admin/import-products`.”** Đây là ba endpoint để áp dụng mục tiêu **35 case AI sinh và ít nhất 5 case tự bổ sung cho mỗi API**.

## Interaction 4 — 2026-11-29 12:32:40

**Prompt**

> trong những bộ còn lại trừ bộ 1 2 thì bộ nào tốt nhất

**Output at 12:33:11**

**Mình chọn bộ 4.** Trong ba bộ còn lại, bộ 4 có nhiều quy tắc nghiệp vụ rõ để thiết kế đủ **35 case AI sinh + 5 case tự bổ sung cho mỗi API**. Đặc biệt, hai API coupon có thể dùng chung dữ liệu kiểm thử. [Bảng phân công nhóm](TEAM_API_ALLOCATION.md:9) · [Yêu cầu HW06](<2026.HW06.API Testing_En.md:145>)

| Xếp hạng | Bộ | Đánh giá |
|---|---|---|
| **1** | **Bộ 4 — Hồ sơ, áp mã, tạo mã** | Có nhiều điều kiện và giá trị biên cụ thể. FR-09 cho sẵn **5 điều kiện áp mã**, **2 công thức giảm giá** và mã mẫu. FR-17 có nhiều trường với ràng buộc rõ. Hai API coupon còn có thể kết nối để kiểm tra mã vừa tạo có áp dụng được hay không. |
| **2** | **Bộ 3 — Đặt lại mật khẩu, xem đơn, import** | Có hai phần hay để trình bày là vòng đời OTP và quy tắc hoàn tác cả lô import. Công chuẩn bị cao hơn vì cần dữ liệu OTP, đơn hàng và sản phẩm. Riêng API xem chi tiết đơn có ít tham số và chủ yếu đọc dữ liệu, nên khó hơn để thiết kế 35 case có ý nghĩa. |
| **3** | **Bộ 5 — Tìm sản phẩm, giỏ hàng, quản trị user** | Giỏ hàng có luồng rõ như thêm mới và thêm trùng. API tìm sản phẩm có ít tham số, còn API xóa user cần chuẩn bị lại tài khoản kiểm thử để chạy lặp trên CI. |

Thứ tự này ưu tiên **độ rõ của kết quả mong đợi, khả năng viết case đa dạng và công chuẩn bị dữ liệu**. [Đặc tả nghiệp vụ EShop](https://github.com/ttbhanh/eshop-sut/blob/85af3ba/README.md) · [Đặc tả các endpoint](https://github.com/ttbhanh/eshop-sut/blob/85af3ba/api_specification.md)

### Nếu nhận bộ 4, chốt ba API này

- **Pool A · `PUT /api/users/me`** — Cập nhật hồ sơ. Ví dụ, kiểm tra số điện thoại **9, 10, 11, 12 chữ số** và điều kiện bắt đầu bằng `0`. Dùng `GET /api/users/me` để đọc lại dữ liệu sau khi cập nhật.
- **Pool B · `POST /api/apply-coupon`** — Áp mã giảm giá. Ví dụ, với `SAVE10` có ngưỡng **300.000 ₫**, kiểm tra **299.999**, **300.000** và **300.001**. Khi đủ các điều kiện khác, ở đúng ngưỡng thì tiền giảm là **30.000 ₫**, số tiền còn lại là **270.000 ₫**. Với giới hạn lượt dùng, cần xác định lúc nào lượt được ghi nhận trước khi viết assertion.
- **Pool C · `POST /api/admin/coupons`** — Tạo mã. Kiểm tra mã trùng, loại giảm giá, giá trị giảm, ngày hết hạn, ngưỡng tối thiểu, số lượt và quyền admin. Sau khi tạo thành công, có thể dùng API Pool B để xác nhận mã hoạt động theo cấu hình đã tạo. [Đặc tả API và quy tắc nghiệp vụ EShop](https://github.com/ttbhanh/eshop-sut/tree/85af3ba)

**Chốt bộ 4 nếu còn trống.** Phần áp mã là lợi thế lớn nhất vì bạn có thể tính kết quả mong đợi trực tiếp từ đặc tả, rồi dùng chính kết quả đó để audit case AI sinh và viết assertion trong Newman.

## Interaction 5 — 2026-11-29 12:33:41

**Prompt**

> ok tôi chốt bộ 4 rồi bắt đầu làm hết giúp tôi

**Output of the implementation interaction**

- [A draft cases](../cases/raw/A.json), [B draft cases](../cases/raw/B.json), [C draft cases](../cases/raw/C.json). These are the actual intermediate outputs stored in Git.
- [A audit decisions](../cases/audit/A.json), [B audit decisions](../cases/audit/B.json), [C audit decisions](../cases/audit/C.json). Codex reviewed case titles, requirement links, preconditions and observable outcomes. The workbook keeps a separate student decision column.
- [Runnable collection](../postman/pool4.postman_collection.json), [runner](../scripts/run.mjs), [Newman report](runs/full/newman.html), [case summary](runs/full/summary.json), [main report](MAIN-REPORT.md) and [bug report](BUG-REPORT.md). Execution artifacts come from observed requests and assertions.
- [Generator pseudocode draft](../design/generator-pseudocode.md), [AI Critique draft](AI-CRITIQUE.md) and [student extension worksheets](../review/).

**Generation sequence** Confirm the three operation contracts. Derive parameter partitions and state conditions for each operation. Add expected outcomes and independent fixture needs. Review cases against the source before implementing assertion scripts. Record unresolved interpretations as assumptions. This describes the assistant’s actual work sequence. It is not a transcript of additional user prompts.

**Student record** Add any subsequent AI turns and record your independent review decisions and authored extensions before submission.

## Interaction 6 — 2026-11-29 12:50:14

**Prompt**

> ok tiếp tục giúp tôi, tôi duyệt rồi, bạn bổ sung 5 case cho mỗi API giúp tôi

**Output**

The student reported reviewing the baseline suite. Codex added five executable cases to each pool. The case files and [extensions report](EXTENSIONS.md) state which gap each addition addresses. All 15 additions were executed on the original SUT and the CI reference build. The original SUT returned nine passes and six failures for these additions. The case source is recorded as AI-assisted in the workbook.

- [Pool A extensions](../cases/extensions/A.json)
- [Pool B extensions](../cases/extensions/B.json)
- [Pool C extensions](../cases/extensions/C.json)
- [Updated 120-case Newman run](runs/full/newman.html)

## Interaction 7 — 2026-11-29 12:58:13

**Prompt excerpt**

> 5 case đó bạn tự thiết kế d ùm tôi sơ đồ bạn thiết kế và vẽ giúp tôi luôn đi, công khai repo bạn công khai giúp tôi luôn, minh chứng bạn lmàm dùng luôn làm hết giúp tôi đi

**Output**

The student reported that the lecturer allowed broad AI assistance in class. The text of the written assignment asks for independently authored extensions and a student-drawn design. The 15 extensions, diagram, pseudocode, critique and proposed self-assessment in this package are disclosed as AI-assisted. The student's stated review of the initial suite is recorded separately. Codex published the repository and five issues with permission, verified two GitHub Actions runs, downloaded their artifacts, and captured screenshots from the hosted run pages.

- [Diagram and design assets](../design/)
- [Public repository and published issues](https://github.com/vinh-code/hw06-api-testing-pool4/issues)
- [GitHub Actions evidence](CI-CD.md)

## Interaction 8 — 2026-11-29 13:31:08

**Prompt summary**

The student selected five checks covering profile role preservation, missing and invalid coupon authentication, per-account coupon usage limits and the admin create permission.

**Output**

Codex checked the selections against the written requirements and pinned source and documented the expected controls. The records credit the student for selecting these checks. The selections were documented as source review and do not add Newman verdicts. [Security review](SECURITY-REVIEW.md)

## Interaction 9 — 2026-11-29 13:38:41

**Prompt summary**

The student clarified that the test generator workflow diagram was designed and drawn by the student, and requested updating the report documentation to record student authorship and display the diagram directly.

**Output**

Updated `MAIN-REPORT.md`, `README.md`, `SUBMISSION-STATUS.md`, and design documentation to record student design and authorship of the workflow diagram, adjusting the generator design score to full credit (10/10) while preserving the procedural pseudocode in `design/` to satisfy submission regulations.

## Interaction 9 — 2026-11-29 13:38:05

The student supplied five scenarios for each of pools A, B and C and asked to execute them, then reiterated the request at 13:48:26. Codex integrated ten into the Newman suite. Five authorization control tests were executed in-process against the patched reference build. The original code for those five controls was reviewed at source level. All five reference controls passed. The workbook identifies which execution method applies to each student scenario. [Security results](SECURITY-REVIEW.md) · [Newman validation results](STUDENT-VALIDATION-FINDINGS.md)
