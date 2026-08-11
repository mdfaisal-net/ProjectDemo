# Implementation Plan – EPMCDMETSS-58510

Goal: implement robust /products sorting while preserving auth flows and safe param parsing.

Story → Deliverables

- us1 | EPMCDMETSS-59448: Deterministic sort order edge cases (display consistently). Add tie-breaker (id ASC) and define null/empty last.
- us2 | EPMCDMETST-59449: requireLogin return-to must preserve original /products?sort=<...> on redirect/expiry.
- us3 | EPMCDMETSS-59450: Strict allowlist mapping for sort query param; missing/unrecognized falls back to default; multiple sort params → first wins.

Phases (relative)
1) Backend - add param parser+whitelist; update SQL ORDER BY for each mode; add tie-breaker and null ordering rules. 2) Routing/Auth - verify return-to includes query param and session expiry parity. 3) UI - select label and selected value must match effective sort. 

Testing & DoNe

- Automated: param parsing (gallery of inputs), allowlist mapping, fallback, multi-palam precedence; sort determinism with ties/nulls. 
- Integration: once unauthenticated /products?sort=price_asc → login returns to same url. 
- Done when: All AC in EPMCDMETSS-59448/49/50 pass; no SQL injection path; manual smoke confirms no filtering.
