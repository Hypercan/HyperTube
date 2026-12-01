# AGENTS.md

## Proje

HyperTube, kendini geliştirmeye odaklı kişisel bir YouTube istemcisi (HackerTube tarzı).

**Problem:** YouTube'da değerli içerik çok, ama öneri algoritması kendini geliştirmeye yönelik videolar yerine alakasız içerikleri öne çıkarıyor.

**Hedef:**

- YouTube Data API ile videoları çekip kendi öneri/filtreleme mantığımızla sunmak.
- Gerçekten değerli, hedefe yönelik ve kendini geliştirme odaklı içerikleri öne çıkarmak; longform içeriklere öncelik vermek.
- İzlerken öğrenileni kalıcı kılmak: her video için kullanıcının kendi Notu (zaman etiketli), Geçmiş ve Kütüphane (ADR-0010).

Terimler `GLOSSARY.md`'de, kararlar `docs/adr/` altında. Stack: Next.js + Vercel + Supabase (ADR-0005).

## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues for `Hypercan/HyperTube` via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
