# Legacy Squad Demo — HR Management API

> An intentionally legacy Node.js/Express codebase for trying [Legacy Squad Framework](https://github.com/hrpimenta/legacy-squad).

This is a small HR management REST API with all the classic legacy problems:

- **SQL injection** — string concatenation in every query
- **Hardcoded secrets** — JWT secret and DB credentials in source code
- **Weak cryptography** — MD5 for password hashing
- **Fat controllers** — business rules buried in route handlers
- **Duplicated logic** — tax calculation copy-pasted across files
- **Dead code** — unused functions never cleaned up
- **No tests** — zero test coverage
- **No input validation** — user input goes straight to SQL
- **eval() usage** — dynamic permission check via eval

~250 lines of code. 8 source files. Enough for Legacy Squad to produce a full diagnostic.

---

## Try Legacy Squad on this project

### 1. Clone and install

```bash
git clone https://github.com/hrpimenta/legacy-squad-demo.git
cd legacy-squad-demo
npx legacy-squad install
```

You don't need to `npm install` the project dependencies — Legacy Squad scans source code, it doesn't run it.

### 2. Check what was generated

```
.legacy-squad/memory/
├── repo-index.json         # Stack, modules, dependencies, integrations
├── findings/
│   ├── index.json          # All findings (slim: id, severity, title)
│   └── security.json       # Full evidence for security findings
└── context-packs.json      # Per-module context, ready for AI agents
```

### 3. Run an AI agent

Open the project in [Claude Code](https://docs.anthropic.com/en/docs/claude-code) or [Codex CLI](https://github.com/openai/codex):

```bash
claude
/legacy-squad:security
```

The agent reads the findings and context packs, analyzes the codebase, and writes a structured security assessment to `.legacy-squad/outputs/assessments/security.md` — with file:line evidence, OWASP/CWE mapping, impact, and recommendation for every finding.

### 4. Run the full workflow

```bash
/legacy-squad:security
/legacy-squad:architecture
/legacy-squad:legacy-code
/legacy-squad:business-rules
/legacy-squad:modernization

/legacy-squad:generate-prs       # Product Refactor Specification
/legacy-squad:generate-sdd       # Software Design Document
/legacy-squad:generate-mmp       # Modernization Master Plan
/legacy-squad:generate-specs     # Execution Specs (YAML)
```

### 5. Check lifecycle status

```bash
npx legacy-squad status
```

---

## What to expect

On this demo project, Legacy Squad typically finds:

| Category | Examples |
|---|---|
| 🔴 **Critical** | SQL injection in auth and user controllers |
| 🔴 **Critical** | Hardcoded JWT secret duplicated in 2 files |
| 🟠 **High** | MD5 password hashing (CWE-328) |
| 🟠 **High** | `eval()` usage in permission check |
| 🟡 **Medium** | Hardcoded database credentials |
| 🟡 **Medium** | No input validation on any endpoint |
| 📐 **Business rules** | Tax brackets, salary increase cap (30%), soft delete, role-based access |
| 🧩 **Architecture** | No layering — controllers talk directly to DB |
| 🪦 **Dead code** | `generateCSV`, `validatePassword`, `isAdmin`, `isManager` |

---

## About this project

This is **not** a real application. It was built specifically to demonstrate Legacy Squad's diagnostic capabilities. The code is intentionally bad — that's the point.

**→ [Legacy Squad Framework](https://github.com/hrpimenta/legacy-squad)** — the tool that analyzes projects like this.

## License

MIT
