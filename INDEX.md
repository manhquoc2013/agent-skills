# INDEX — agent-skills — Chỉ mục Tri thức

> Chỉ mục trung tâm cho con người và AI Agent.
> Cặp tài liệu: `INDEX.md` (điều hướng + tra cứu) ↔ `KNOWLEDGE_BASE.md` (module chi tiết, mã `KB-xxx`).
> Sinh ngày 2026-12-19 từ dữ liệu thực tế trong workspace (git HEAD `7e5c352`; cập nhật cùng ngày sau đợt rà soát P0–P3).
> Kho `knowledges/` **không được git track**. Tải về để tham khảo bằng `scripts/fetch-knowledges.ps1`.

---

## 1. Bản đồ kiến trúc (System Map)

```text
agent-skills/  (workspace — catalog skill kỹ thuật cho AI coding agent)
│
├── INDEX.md                 ◄── bạn đang ở đây (chỉ mục tổng)
├── KNOWLEDGE_BASE.md        (module chi tiết: KB-001 dự án; KB-101..KB-112 kho tham khảo)
│
├── skills/                  (workflow SKILL.md — tài sản tái sử dụng)
├── agents/                  (persona review)
├── references/              (checklist dùng chung của pack — KHÁC với knowledges/)
├── docs/                    (setup guide, spec, onboarding)
│
├── knowledges/              (kho tham khảo — 12 dự án mã nguồn mở, vendored, không track git)
│   ├── ponytail/                      ── lazy senior-dev: ít code, review/audit, shortcut ledger
│   ├── ui-ux-pro-max-skill/           ── design intelligence: BM25 search + design system
│   ├── superpowers/                   ── methodology skill: spec → plan → TDD → review
│   ├── skills/                        ── Matt Pocock skills: grill, glossary, engineering/productivity
│   ├── loop-engineering/              ── pattern library vận hành agent quanh codebase
│   ├── gsd-core/                      ── spec-driven + context engineering, phase loop
│   ├── claude-code-best-practice/     ── best practice Claude Code: agents/commands/skills/hooks
│   ├── caveman/                       ── skill + proxy: nói ít, đọc ít, token recoverable
│   ├── playwright-cli/                ── CLI Playwright token-efficient cho coding agent
│   ├── taste-skill/                   ── art direction + copy + browser check, chống UI generic
│   ├── gsap-skills/                   ── skill chính thức GSAP: timeline, ScrollTrigger, React
│   └── agent-skills/                  ── snapshot upstream addyosmani/agent-skills (không phải working tree)
│
├── scripts/fetch-knowledges.ps1
└── scripts/knowledges-sources.json
```

`references/` (gốc repo) là checklist nội bộ của pack. `knowledges/` là thư viện bên thứ ba chỉ để đọc. Hai thư mục này không thay thế nhau.

---

## 2. Bảng tra cứu nhanh (Master Lookup Table)

| Mã / Chủ đề | Đường dẫn file | Tóm tắt 1 dòng (Core Purpose) | Từ khóa truy xuất | Phụ thuộc |
|---|---|---|---|---|
| INDEX.md | `INDEX.md` | Chỉ mục điều hướng tri thức workspace | `index map glossary conventions` | — |
| KNOWLEDGE_BASE.md | `KNOWLEDGE_BASE.md` | Module chi tiết để đọc/chunk kho tham khảo | `knowledge-base kb-101 kb-112` | INDEX.md |
| Catalog skill | `skills/` | Workflow sản xuất cho agent | `skills skill.md lifecycle` | — |
| Checklist pack | `references/` | Checklist dùng chung (testing, security, DoD, …) | `references checklists` | skills/ |
| Tải kho tham khảo | `scripts/fetch-knowledges.ps1` | Clone/cập nhật `knowledges/` từ GitHub, không đưa vào git | `fetch knowledges clone dry-run` | `scripts/knowledges-sources.json` |
| Nguồn upstream | `scripts/knowledges-sources.json` | Manifest 12 repo GitHub của kho tham khảo | `knowledges-sources manifest` | — |
| KB-101 — Ponytail | `knowledges/ponytail/` | Skill/lazy senior-dev: ít code, review 4 phần, audit, shortcut | `ponytail lazy yagni review audit` | (chi tiết KB-101) |
| KB-102 — UI UX Pro Max | `knowledges/ui-ux-pro-max-skill/` | Design intelligence: tìm style/màu/font/UX + sinh design system | `ui ux design-system bm25 search` | (chi tiết KB-102) |
| KB-103 — Superpowers | `knowledges/superpowers/` | Methodology cho coding agent: brainstorm, plan, TDD, review | `superpowers tdd brainstorming plan` | (chi tiết KB-103) |
| KB-104 — Matt Pocock skills | `knowledges/skills/` | Skill nhỏ, ghép được: grill, glossary, engineering/productivity | `mattpocock grill glossary skills` | (chi tiết KB-104) |
| KB-105 — Loop Engineering | `knowledges/loop-engineering/` | Pattern vận hành agent quanh codebase (triage, PR, gate) | `loop triage gate audit worktree` | (chi tiết KB-105) |
| KB-106 — GSD Core | `knowledges/gsd-core/` | Spec-driven + context engineering theo phase loop | `gsd spec context phase verify` | (chi tiết KB-106) |
| KB-107 — Claude Code Best Practice | `knowledges/claude-code-best-practice/` | Best practice Claude Code: subagent, command, skill, hook, memory | `claude-code agents skills hooks` | (chi tiết KB-107) |
| KB-108 — Caveman | `knowledges/caveman/` | Skill + local proxy: câu trả lời ngắn, tool output nhỏ, bản gốc recover được | `caveman token compress proxy` | (chi tiết KB-108) |
| KB-109 — Playwright CLI | `knowledges/playwright-cli/` | CLI Playwright + skill cho coding agent, tiết kiệm token hơn MCP | `playwright-cli browser snapshot session` | (chi tiết KB-109) |
| KB-110 — Taste Skill | `knowledges/taste-skill/` | Art direction, copy, kiểm tra trình duyệt cho website/dashboard | `taste-skill design copywriting browser` | (chi tiết KB-110) |
| KB-111 — GSAP Skills | `knowledges/gsap-skills/` | Skill chính thức GSAP: core, timeline, ScrollTrigger, React/Vue/Svelte | `gsap animation scrolltrigger timeline` | (chi tiết KB-111) |
| KB-112 — Addy Osmani agent-skills | `knowledges/agent-skills/` | Snapshot upstream: 26 skill lifecycle, 10 lệnh, persona a11y | `addyosmani upstream agent-skills a11y` | (chi tiết KB-112) |

---

## 3. Cách tải kho tham khảo

```powershell
powershell -File scripts/fetch-knowledges.ps1 -DryRun
powershell -File scripts/fetch-knowledges.ps1
powershell -File scripts/fetch-knowledges.ps1 -Only ponytail
```

- Cả 12 kho trong `knowledges/` hiện là **git clone** (clone nông, một nhánh). Script xử lý: thiếu thư mục → clone mới; đã là git clone → shallow fetch + hard reset về tip mới; thư mục tồn tại nhưng không phải git clone → **bỏ qua**, trừ khi chạy `-Force` (xoá và clone lại). Clone trỏ sai URL cũng cần `-Force`.
- **Chính sách vendoring:** không copy mã từ `knowledges/` vào `skills/`; chỉ đọc để đối chiếu thiết kế. Ngoại lệ duy nhất đã ghi rõ: dữ liệu **MIT** của UI UX Pro Max (`nextlevelbuilder/ui-ux-pro-max-skill`) được vendor trong `skills/frontend-ui-engineering/` (`data/`, `scripts/`, `scripts/search.py`), kèm `data/data-provenance.json` và `data/google-font-licenses.json`; khi cập nhật phải giữ ghi công license MIT (Next Level Builder).
- Mỗi repo trong `knowledges/` giữ LICENSE riêng. Các bản đã đọc: MIT (ponytail, ui-ux-pro-max-skill, superpowers, skills, loop-engineering, gsd-core, claude-code-best-practice, taste-skill, gsap-skills, agent-skills); Apache-2.0 (caveman từ 3.0.0, playwright-cli).

### Trạng thái khai thác (exploitation status)

Đối chiếu tại lần rà soát 2026-12-19. "Độ tươi" so dữ liệu/commit upstream với bản trong workspace; chỉ `ui-ux-pro-max-skill` có độ lệch được ghi nhận (dữ liệu vendored trong host cũ hơn upstream), các kho còn lại là bản clone local chưa ghi nhận lệch.

| Repo | License | Cơ chế độc đáo | Đã áp dụng? | File đích trong host | Độ tươi |
|---|---|---|---|---|---|
| `ponytail` | MIT | Lazy senior-dev: nấc tối thiểu vẫn đủ, review 4 phần, ledger `shortcut: <ceiling>, <upgrade trigger>` | Một phần | `skills/code-simplification/SKILL.md`, `skills/technical-debt-and-shortcuts/SKILL.md` | Ổn định (clone local) |
| `ui-ux-pro-max-skill` | MIT | BM25 search + sinh design system từ yêu cầu dự án | Có (vendored MIT, có ghi công) | `skills/frontend-ui-engineering/data/`, `skills/frontend-ui-engineering/scripts/`, `skills/frontend-ui-engineering/scripts/search.py`, `scripts/ui-search.*` | **LỆCH**: host 79 style / 192 profile / 119 UX / 22 stack / 17 motion preset (`2026-08-26`) so với upstream 80 / 194 / 141 / 23 / 20 (`verifiedAt 2026-11-26`) |
| `superpowers` | MIT | Brainstorm → spec → plan → TDD; subagent-driven development; writing-skills (TDD cho skill) | Một phần | `skills/test-driven-development/`, `skills/verification-before-completion/`, `skills/dispatching-parallel-agents/`, `skills/receiving-code-review/`, `skills/doubt-driven-development/`, `references/orchestration-patterns.md` (pattern 6), `docs/skill-anatomy.md` (Skill-Authoring TDD) | Ổn định (clone local) |
| `skills` (Matt Pocock) | MIT | Grill yêu cầu + glossary/ngôn ngữ chung chống lệch ý | Một phần | `skills/interview-me/SKILL.md`, `skills/document-clarification/SKILL.md`, `skills/context-engineering/SKILL.md` (glossary `CONTEXT.md`) | Ổn định (clone local) |
| `loop-engineering` | MIT | Loop vận hành quanh codebase: triage/gate, worktree cô lập, thang L1→L3, `STATE.md` | Một phần | `skills/autonomous-agent-workflow/SKILL.md`, `references/orchestration-patterns.md` (autonomy ladder), `references/state-and-context.md`, `plugin-context.md` | Ổn định (clone local) |
| `gsd-core` | MIT | Phase loop Discuss → Plan → Execute → Verify → Ship; `STATE.md`/`CONTEXT.md` sống qua phiên | Một phần | `references/state-and-context.md`, `skills/planning-and-task-breakdown/SKILL.md`, `skills/context-engineering/SKILL.md` | Ổn định (clone local) |
| `claude-code-best-practice` | MIT | Best practice Claude Code: subagent/command/skill/hook/memory, settings precedence | Một phần | `docs/agents.md`, `agents/`, `references/orchestration-patterns.md`, `hooks/` | Ổn định (clone local) |
| `caveman` | Apache-2.0 (từ 3.0.0; bản cũ MIT) | Nói ít, đọc ít, payload verbatim | Không (chỉ tham khảo) | Không có file đích; tham khảo cho ngân sách context | Ổn định (clone local) |
| `playwright-cli` | Apache-2.0 | CLI browser tiết kiệm token + session/snapshot | Một phần (fallback) | `skills/browser-testing-with-devtools/SKILL.md` (Playwright CLI fallback) | Ổn định (clone local) |
| `taste-skill` | MIT | Art direction + copy + browser check chống UI generic | Không (chỉ tham khảo) | Không có file đích; tham khảo cho `frontend-ui-engineering` | Ổn định (clone local) |
| `gsap-skills` | MIT | Skill GSAP chính thức: timeline, ScrollTrigger, React/Vue/Svelte | Không (chỉ tham khảo) | Không có file đích; tham khảo khi UI cần motion | Ổn định (clone local) |
| `agent-skills` (Addy Osmani) | MIT | Snapshot pack gốc upstream để đối chiếu | Không (chỉ đối chiếu) | `skills/`, `agents/`, `references/` của fork | Snapshot clone `57d90c8`; không tự đồng bộ |

---

## 4. Gaps / Cần làm rõ

1. Mô tả Phần B trong `KNOWLEDGE_BASE.md` dựa trên README (+ `AGENTS.md`/`CLAUDE.md` khi có) của từng kho đã đọc; chưa lập chỉ mục toàn bộ mã nguồn bên dưới.
2. Cả 12 kho trong `knowledges/` đã là git clone (không còn thư mục giải nén), khôi phục/cập nhật bằng `fetch-knowledges.ps1`. Riêng dữ liệu vendored trong `skills/frontend-ui-engineering/data/` vẫn là bản chụp `2026-08-26`, cũ hơn upstream UI UX Pro Max (`verifiedAt 2026-11-26`): host 79/192/119/22/17 so với upstream 80/194/141/23/20 — cần đồng bộ khi có dịp.
3. Bản ghi lịch sử trong `docs/intel/` vẫn nhắc `docs/references/` — đó là nhật ký cũ, không phải đường dẫn còn hiệu lực.
4. `references/` và `knowledges/` dễ nhầm tên; contributor mới cần đọc mục 1 trước khi sửa skill.
5. `knowledges/agent-skills/` là snapshot upstream `addyosmani/agent-skills`. Catalog đang sửa nằm ở `skills/` của working tree (fork `manhquoc2013/agent-skills`), không lấy skill từ snapshot đó để ghi đè pack.
