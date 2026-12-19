# KNOWLEDGE_BASE — agent-skills

> Bộ tài liệu đọc hiểu kho tham khảo, phân rã theo module để đọc/chunk.
> Quy ước mã module: `KB-001` = dự án agent-skills; `KB-101..KB-112` = dự án tham khảo trong `knowledges/`.
> Mọi module chỉ tổng hợp từ nguồn đã đọc; phần chưa rõ nằm ở Gaps (INDEX.md §4), không suy diễn bổ sung.
> `knowledges/` không nằm trong git. Tải về: `powershell -File scripts/fetch-knowledges.ps1`.

---

## PHẦN A — DỰ ÁN AGENT-SKILLS

### [KB-001] Tổng quan catalog skill
- **Nguồn tham chiếu:** `README.md`, `AGENTS.md`, `CLAUDE.md`
- **Tags:** `#agent-skills #lifecycle #skills #references`
- **Mục đích cốt lõi:** Đóng gói workflow kỹ thuật cấp senior thành `SKILL.md` để agent làm theo nhất quán qua các pha Define → Plan → Build → Verify → Review → Ship.
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* mỗi skill là quy trình có bước và điều kiện thoát, không phải văn xuôi tham khảo. Checklist dùng chung nằm ở `references/`. Kho bên thứ ba nằm ở `knowledges/` và không được copy vào skill — ngoại lệ duy nhất đã ghi rõ là dữ liệu MIT của UI UX Pro Max được vendor trong `skills/frontend-ui-engineering/` kèm ghi công license.
  - *Outputs / Side-effects:* skill, persona, slash command, eval case.
- **Điểm lưu ý & Rủi ro:** `references/` (nội bộ pack) khác `knowledges/` (thư viện ngoài, không track git).

---

## PHẦN B — KHO THAM KHẢO `knowledges/` (KB-101..KB-112)

> Mỗi module = một dự án mã nguồn mở vendored. Nguồn đọc: README gốc + (`AGENTS.md` / `CLAUDE.md` khi có) + LICENSE.
> Mục "Liên hệ với agent-skills" chỉ nêu mối liên hệ nhìn thấy được từ nguồn đã đọc.

### Trạng thái khai thác (tóm tắt)

License và cơ chế độc đáo chi tiết: xem `INDEX.md` §3. Đối chiếu tại lần rà soát 2026-12-19.

| Repo | Đã áp dụng? | File đích trong host | Độ tươi |
|---|---|---|---|
| `ponytail` | Một phần | `skills/code-simplification/`, `skills/technical-debt-and-shortcuts/` | Ổn định (clone local) |
| `ui-ux-pro-max-skill` | Có (vendored MIT, giữ ghi công) | `skills/frontend-ui-engineering/data/`, `scripts/`, `scripts/search.py`, `scripts/ui-search.*` | **LỆCH**: host 79/192/119/22/17 (`2026-08-26`) < upstream 80/194/141/23/20 (`2026-11-26`) |
| `superpowers` | Một phần | nhiều skill trong `skills/`, `references/orchestration-patterns.md`, `docs/skill-anatomy.md` | Ổn định (clone local) |
| `skills` | Một phần | `skills/interview-me/`, `skills/document-clarification/`, `skills/context-engineering/` | Ổn định (clone local) |
| `loop-engineering` | Một phần | `skills/autonomous-agent-workflow/`, `references/orchestration-patterns.md`, `references/state-and-context.md`, `plugin-context.md` | Ổn định (clone local) |
| `gsd-core` | Một phần | `references/state-and-context.md`, `skills/planning-and-task-breakdown/`, `skills/context-engineering/` | Ổn định (clone local) |
| `claude-code-best-practice` | Một phần | `docs/agents.md`, `agents/`, `references/orchestration-patterns.md`, `hooks/` | Ổn định (clone local) |
| `caveman` | Không (tham khảo) | — | Ổn định (clone local) |
| `playwright-cli` | Một phần (fallback) | `skills/browser-testing-with-devtools/` | Ổn định (clone local) |
| `taste-skill` | Không (tham khảo) | — | Ổn định (clone local) |
| `gsap-skills` | Không (tham khảo) | — | Ổn định (clone local) |
| `agent-skills` | Không (đối chiếu) | `skills/`, `agents/`, `references/` của fork | Snapshot clone `57d90c8` |

---

### [KB-101] Ponytail — Lazy senior dev trong coding agent
- **Nguồn tham chiếu:** `knowledges/ponytail/README.md`, `knowledges/ponytail/AGENTS.md`, `knowledges/ponytail/LICENSE`
- **Tags:** `#ponytail #yagni #minimal-diff #review #audit`
- **Mục đích cốt lõi:** Đưa tư duy "lazy senior dev" vào agent: chỉ viết phần task cần, tái sử dụng nền tảng/code sẵn có, không cắt validation, xử lý lỗi, bảo mật, accessibility.
- **Luồng hoạt động:** trước khi viết, liệt kê caller/test/fixture bị ảnh hưởng → chọn nấc nhỏ nhất vẫn đủ (không cần tồn tại → đã có trong repo → stdlib → dependency → một dòng → code tối thiểu) → review/audit xếp hạng finding.
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* README nêu benchmark Ponytail 5 (`-53%` code, `-45%` token, `98%` logic rủi ro có test); `/ponytail-review` đọc cả file ngoài diff; `/ponytail-audit` xếp hạng việc cần sửa trước. `AGENTS.md` yêu cầu shortcut có dạng `shortcut: <limit>, <upgrade trigger>`.
  - *Outputs / Side-effects:* diff nhỏ hơn; finding review 4 phần (what / problem / fix / nếu bỏ qua).
- **Điểm lưu ý & Rủi ro:** MIT (DietrichGebert, 2026). Repo này đã lấy cảm hứng cho `code-simplification` và quy tắc shortcut; không copy nguyên văn skill Ponytail.

### [KB-102] UI UX Pro Max — Design intelligence cho agent
- **Nguồn tham chiếu:** `knowledges/ui-ux-pro-max-skill/README.md`, `knowledges/ui-ux-pro-max-skill/CLAUDE.md`, `knowledges/ui-ux-pro-max-skill/LICENSE`
- **Tags:** `#ui #ux #design-system #bm25 #search`
- **Mục đích cốt lõi:** Skill/công cụ cung cấp trí tuệ thiết kế: tìm style, palette, font, chart, guideline UX; bản upstream sinh design system từ yêu cầu dự án.
- **Luồng hoạt động:** `python3 src/ui-ux-pro-max/scripts/search.py "<query>" --domain <domain>` (các domain: product, style, typography, color, landing, chart, ux, icons, …) → (tuỳ chọn) `--design-system` để sinh pattern/style/màu/chữ.
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* Upstream (verifiedAt `2026-11-26`): 80 UI styles, 194 reasoning profiles, 141 UX guidelines, 23 stack guides, 20 motion presets. Dữ liệu vendored trong host (`skills/frontend-ui-engineering/data/`) là bản cũ hơn (`2026-08-26`): 79 style / 192 profile / 119 UX / 22 stack / 17 motion preset. `CLAUDE.md` mô tả BM25 + regex, source of truth `src/ui-ux-pro-max/`, không dùng symlink vì git-on-Windows. Checklist pre-delivery: không dùng emoji làm icon, contrast chữ 4.5:1, focus visible, `prefers-reduced-motion`.
  - *Outputs / Side-effects:* khuyến nghị thiết kế; design system dạng văn bản có pattern/style/màu/typography.
- **Điểm lưu ý & Rủi ro:** MIT (Next Level Builder, 2024). Liên hệ trực tiếp với `frontend-ui-engineering` của repo này (search local + checklist UI). Không copy dataset từ `knowledges/` vào git của agent-skills; ngoại lệ duy nhất đã ghi rõ là bản MIT của UI UX Pro Max được vendor trong `skills/frontend-ui-engineering/data/` + `scripts/` (`data/data-provenance.json`, `data/google-font-licenses.json`), phải giữ ghi công license khi cập nhật.

### [KB-103] Superpowers — Methodology skill cho coding agent
- **Nguồn tham chiếu:** `knowledges/superpowers/README.md`, `knowledges/superpowers/AGENTS.md`, `knowledges/superpowers/LICENSE`
- **Tags:** `#superpowers #tdd #brainstorming #plans #subagent`
- **Mục đích cốt lõi:** Methodology đầy đủ cho coding agent: hỏi rõ việc cần làm, viết spec theo khúc, lập plan, TDD red/green, rồi subagent-driven-development.
- **Luồng hoạt động:** kích hoạt skill tự động → brainstorming/spec → implementation plan → TDD + YAGNI + DRY → thực thi theo plan, có review.
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* README liệt kê skill theo nhóm Testing (`test-driven-development`), Debugging (`systematic-debugging`, `verification-before-completion`), Collaboration (`brainstorming`, `writing-plans`, `dispatching-parallel-agents`, `requesting-code-review`, `receiving-code-review`, …), Meta (`writing-skills`, `using-superpowers`). Triết lý: TDD, systematic over ad-hoc, complexity reduction, evidence over claims.
  - *Outputs / Side-effects:* spec, plan, test, review.
- **Điểm lưu ý & Rủi ro:** MIT (Jesse Vincent, 2025). `docs/comparison.md` của repo này so sánh Superpowers với agent-skills. `AGENTS.md` của Superpowers là quy tắc đóng góp của *họ*, không áp dụng khi sửa agent-skills.

### [KB-104] Skills For Real Engineers — Matt Pocock
- **Nguồn tham chiếu:** `knowledges/skills/README.md`, `knowledges/skills/AGENTS.md`, `knowledges/skills/package.json`, `knowledges/skills/LICENSE`
- **Tags:** `#skills #grill #glossary #engineering #productivity`
- **Mục đích cốt lõi:** Bộ skill nhỏ, dễ sửa, ghép được cho kỹ sư — đối lập với hệ thống "sở hữu cả quy trình" như GSD.
- **Luồng hoạt động:** cài plugin hoặc `npx skills` → chạy `/setup-matt-pocock-skills` một lần mỗi repo → dùng skill engineering/productivity.
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* failure mode #1 là lệch yêu cầu → `/grill-me` hoặc `/grill-with-docs`; failure mode #2 là agent quá dài dòng → ngôn ngữ chung / glossary. `AGENTS.md` chia bucket `engineering/`, `productivity/`, `misc/`, `in-progress/`, `deprecated/`. Upstream: `https://github.com/mattpocock/skills`.
  - *Outputs / Side-effects:* skill đã cài; glossary/ADR khi dùng grill-with-docs.
- **Điểm lưu ý & Rủi ro:** MIT (Matt Pocock, 2026). `docs/comparison.md` cũng so sánh bộ này. Đường dẫn local là `knowledges/skills/` — không nhầm với `skills/` của agent-skills.

### [KB-105] Loop Engineering — Pattern vận hành agent quanh codebase
- **Nguồn tham chiếu:** `knowledges/loop-engineering/README.md`, `knowledges/loop-engineering/AGENTS.md`, `knowledges/loop-engineering/LICENSE`
- **Tags:** `#loop #triage #gate #audit #worktree`
- **Mục đích cốt lõi:** "Stop prompting. Design the loop. Get a score." — thư viện pattern để agent phát hiện việc, giao việc, kiểm chứng, lưu state.
- **Luồng hoạt động:** `npx @cobusgreyling/loop init . --pattern daily-triage --tool claude` → `loop doctor` → tuần đầu report-only (L1) → chỉ lên L2/L3 khi verifier ổn định.
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* pattern gồm Daily Triage, Thin loop, PR Babysitter, CI Sweeper, Dependency Sweeper, Changelog Drafter, Post-Merge Cleanup, Issue Triage. README cảnh báo token cost và lỗi khi chạy unattended. `AGENTS.md`: cô lập thay đổi không giám sát bằng git worktree; pattern mới phải có trong `patterns/registry.yaml`.
  - *Outputs / Side-effects:* `STATE.md`, điểm Loop Ready, PR.
- **Điểm lưu ý & Rủi ro:** MIT (Cobus Greyling and contributors, 2026). Gần với autonomous/loop workflow của agent-skills; không đưa CLI loop vào runtime của pack.

### [KB-106] GSD Core — Spec-driven + context engineering
- **Nguồn tham chiếu:** `knowledges/gsd-core/README.md`, `knowledges/gsd-core/LICENSE`
- **Tags:** `#gsd #spec-driven #context-engineering #phase-loop`
- **Mục đích cốt lõi:** Hệ meta-prompting / context engineering / spec-driven cho nhiều runtime; chống context rot bằng subagent ngữ cảnh sạch.
- **Luồng hoạt động:** mỗi milestone lặp 5 bước: Discuss → Plan → Execute (wave song song, mỗi executor context sạch) → Verify → Ship.
- **Thành phần kỹ thuật chính:**
  - *Inputs / Triggers:* `npx @opengsd/gsd-core@latest`; `/gsd-new-project` hoặc `/gsd-onboard`.
  - *Core Logic / Rules:* README: nghiên cứu/lập kế hoạch/thực thi nặng chạy trong subagent; artifact `STATE.md` và `CONTEXT.md` sống qua phiên; bước verify đi lại phần đã làm trước khi tuyên bố xong. Cài bằng installer, không copy tay `agents/` hay `commands/`.
  - *Outputs / Side-effects:* phase đã ship, PR, state đã archive.
- **Điểm lưu ý & Rủi ro:** MIT (Open GSD, 2026). Upstream `https://github.com/open-gsd/gsd-core`. Gần `spec-driven-development` và `planning-and-task-breakdown`; không thay installer GSD vào pack này.

### [KB-107] Claude Code Best Practice — Cấu hình và orchestration Claude Code
- **Nguồn tham chiếu:** `knowledges/claude-code-best-practice/README.md`, `knowledges/claude-code-best-practice/CLAUDE.md`, `knowledges/claude-code-best-practice/LICENSE`
- **Tags:** `#claude-code #subagents #skills #hooks #memory`
- **Mục đích cốt lõi:** Kho best practice / implementation mẫu cho Claude Code: subagent, command, skill, workflow, hook, MCP, plugin, memory.
- **Luồng hoạt động:** README bảng CONCEPTS ánh xạ từng tính năng tới vị trí (`.claude/agents/`, `.claude/commands/`, `.claude/skills/<name>/SKILL.md`, …). `CLAUDE.md` mô tả ví dụ Command → Agent → Skill (weather-orchestrator).
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* `CLAUDE.md` yêu cầu giữ CLAUDE.md dưới 200 dòng; rules có `paths:` được lazy-load; subagent không gọi subagent khác qua bash mà dùng Agent tool; cấu hình settings có thứ tự managed → command line → local → project → user.
  - *Outputs / Side-effects:* tài liệu best-practice, implementation mẫu, presentation.
- **Điểm lưu ý & Rủi ro:** MIT (Shayan Rais, 2025-2026). Hữu ích khi chỉnh adapter Claude Code của repo này (`.claude/commands/`, personas trong `agents/`). Quy tắc "mỗi file một commit" chỉ thuộc repo tham khảo, không phải quy ước của agent-skills.

### [KB-108] Caveman — Nói ít, đọc ít, giữ nguyên code
- **Nguồn tham chiếu:** `knowledges/caveman/README.md`, `knowledges/caveman/LICENSING.md`, `knowledges/caveman/LICENSE`
- **Tags:** `#caveman #tokens #compress #proxy #skill`
- **Mục đích cốt lõi:** Skill + local proxy cho coding agent: câu trả lời ngắn hơn, tool output nhỏ hơn, bản gốc vẫn recover được. Code giữ nguyên từng ký tự.
- **Luồng hoạt động:** `npx @caveman-ai/cli@latest` (cần Node.js 22.13+) hoặc chỉ skill `npx skills add JuliusBrussee/caveman -g`. Sáu "rocks": Say less, Read less, Auto, Blocks, Waste fixes, Browse.
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* README: `/caveman` trả lời theo cấu trúc answer-first; không đụng prompt người dùng; payload (code/lệnh/path/error) verbatim. Read less đo 42.9% rẻ hơn trên 32 task Sonnet 5.5 (32/32 pass). Có skill `caveman`, `ultracave`, `megacave` và nhiều skill phụ trong `skills/`.
  - *Outputs / Side-effects:* session rẻ hơn; output ngắn; proxy chạy local.
- **Điểm lưu ý & Rủi ro:** Apache-2.0 từ 3.0.0 (`LICENSING.md`); `LICENSE-MIT` giữ bản MIT trước đó. Caveman Cloud không nằm trong repo này. Liên hệ với token budget / progressive disclosure của agent-skills; không gắn proxy vào pack.

### [KB-109] Playwright CLI — Browser automation token-efficient cho coding agent
- **Nguồn tham chiếu:** `knowledges/playwright-cli/README.md`, `knowledges/playwright-cli/skills/playwright-cli/SKILL.md`, `knowledges/playwright-cli/LICENSE`
- **Tags:** `#playwright-cli #browser #skill #session #snapshot`
- **Mục đích cốt lõi:** CLI vào Playwright, đóng gói SKILL. README khuyến nghị CLI+SKILL cho coding agent vì ít token hơn MCP; MCP vẫn hợp vòng lặp khám phá / self-healing dài.
- **Luồng hoạt động:** `npm install -g @playwright/cli@latest` → `playwright-cli install --skills` → agent gọi `open`/`goto`/`click`/`fill`/`snapshot`/`find`/`screenshot`. Session: `-s=name`, `--persistent`, `PLAYWRIGHT_CLI_SESSION`.
- **Thành phần kỹ thuật chính:**
  - *Inputs / Triggers:* Node.js 20+; Claude Code, Copilot, hoặc agent khác.
  - *Core Logic / Rules:* headless mặc định; `--headed` để thấy browser. Profile mặc định trong bộ nhớ; headless tự tắt sau 1 giờ không lệnh. `playwright-cli show` mở dashboard session.
  - *Outputs / Side-effects:* thao tác trình duyệt, snapshot, screenshot.
- **Điểm lưu ý & Rủi ro:** Apache-2.0. Liên hệ `browser-testing-with-devtools` của pack này; không thay skill nội bộ bằng CLI này.

### [KB-110] Taste Skill — Art direction cho coding agent
- **Nguồn tham chiếu:** `knowledges/taste-skill/README.md`, `knowledges/taste-skill/LICENSE`
- **Tags:** `#taste-skill #design #copywriting #browser-check #anti-slop`
- **Mục đích cốt lõi:** Taste Skill 2.6 giúp agent thiết kế website, portfolio, dashboard: nhận brief + asset, chọn layout, viết copy, kiểm tra trên trình duyệt.
- **Luồng hoạt động:** `npx skills add Leonxlnx/taste-skill --skill design-taste-frontend`. Có skill riêng `taste-copywriting`. Script local (`look.mjs`, `style.mjs`, …) cần Node 22+ và Chrome/Edge/Chromium.
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* viết câu đầu trước layout; inspect ảnh/font/clip trước khi dựng trang; style selector lấy từ brief + material; kiểm tra phone layout. Compact ZIP không cần cài global.
  - *Outputs / Side-effects:* trang đã dựng; preview `.taste-skill/`; copy.
- **Điểm lưu ý & Rủi ro:** MIT (Leonxlnx, 2026). Gần `frontend-ui-engineering` và KB-102; không copy skill Taste vào `skills/` của pack.

### [KB-111] GSAP Skills — Skill chính thức GreenSock cho agent
- **Nguồn tham chiếu:** `knowledges/gsap-skills/README.md`, `knowledges/gsap-skills/LICENSE`
- **Tags:** `#gsap #animation #scrolltrigger #timeline #react`
- **Mục đích cốt lõi:** Skill chính thức dạy agent dùng GSAP đúng: core API, timeline, ScrollTrigger, plugin, React/Vue/Svelte, vanilla, performance.
- **Luồng hoạt động:** `npx skills add https://github.com/greensock/gsap-skills` hoặc copy thư mục `skills/`.
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* 8 skill: `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-utils`, `gsap-react`, `gsap-performance`, `gsap-frameworks`. Pattern chuẩn: `gsap.registerPlugin`, ưu tiên transform/`autoAlpha`, timeline thay chuỗi delay, `useGSAP` + cleanup. README: GSAP và plugin (kể cả SplitText, MorphSVG) miễn phí từ package `gsap`.
  - *Outputs / Side-effects:* animation đúng API; cleanup khi unmount.
- **Điểm lưu ý & Rủi ro:** MIT (GreenSock, 2026). Tham khảo khi UI cần motion; `frontend-ui-engineering` của pack vẫn là skill điều phối, không nhúng GSAP vào catalog trừ khi có yêu cầu.

### [KB-112] Addy Osmani agent-skills — Snapshot upstream của pack
- **Nguồn tham chiếu:** `knowledges/agent-skills/README.md`, `knowledges/agent-skills/AGENTS.md`, `knowledges/agent-skills/CLAUDE.md`, `knowledges/agent-skills/LICENSE`
- **Tags:** `#addyosmani #agent-skills #upstream #lifecycle #a11y`
- **Mục đích cốt lõi:** Pack gốc production-grade engineering skills cho AI coding agent. Working tree hiện tại là fork `manhquoc2013/agent-skills`; thư mục này chỉ để đối chiếu upstream, không phải catalog đang sửa.
- **Luồng hoạt động:** `npx skills add addyosmani/agent-skills`. Claude Code: `/plugin marketplace add addyosmani/agent-skills`. Slash command upstream: `/spec`, `/plan`, `/build`, `/test`, `/constraints`, `/review`, `/webperf`, `/a11y`, `/code-simplify`, `/ship`.
- **Thành phần kỹ thuật chính:**
  - *Core Logic / Rules:* README: 26 skill (25 lifecycle + `using-agent-skills`). Có `constraint-driven-development` và `accessibility-engineering`. Persona: `code-reviewer`, `test-engineer`, `security-auditor`, `web-performance-auditor`, `accessibility-auditor`. Vòng đời DEFINE → PLAN → BUILD → VERIFY → REVIEW → SHIP; skill là workflow có bước, anti-rationalization, verification.
  - *Outputs / Side-effects:* skill, persona, slash command, checklist `references/`, eval cases.
- **Điểm lưu ý & Rủi ro:** MIT (Addy Osmani, 2025). Đường dẫn local là `knowledges/agent-skills/` — không nhầm với `skills/` của working tree. Snapshot clone `57d90c8`: upstream có `accessibility-engineering`; fork local có thêm `autonomous-agent-workflow`, `dispatching-parallel-agents`, `document-clarification`, `receiving-code-review`, `technical-debt-and-shortcuts`, `verification-before-completion`. Không copy skill từ snapshot vào `skills/` trừ khi có yêu cầu đồng bộ rõ ràng.

---

### Gaps tổng kết Phần B
- Chưa đọc sâu toàn bộ mã của từng kho; chỉ mục dừng ở README + file hướng dẫn agent đã mở.
- Toàn bộ 12 kho đã là git clone (khắc phục tình trạng snapshot giải nén trước đây). `fetch-knowledges.ps1` cập nhật bằng shallow fetch + hard reset; chỉ skip thư mục không phải git clone khi thiếu `-Force`.
- LICENSE đã đọc: MIT hoặc Apache-2.0 tùy kho; vẫn phải đọc LICENSE từng kho trước khi tái sử dụng, không copy mã vào `skills/` — ngoại lệ duy nhất đã ghi rõ: dữ liệu MIT UI UX Pro Max vendor trong `skills/frontend-ui-engineering/`, giữ license attribution.
- `knowledges/agent-skills/` là upstream Addy Osmani; catalog đang bảo trì nằm ở `skills/` của fork.
