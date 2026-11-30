# Domain Docs

Layout: **single-context**

## Locations

| Artifact | Path |
|---|---|
| Glossary | `GLOSSARY.md` (repo root) |
| ADRs | `docs/adr/` |

## Rules for agents

- **Always read `GLOSSARY.md`** before making domain decisions or naming new entities.
- **Check `docs/adr/`** before proposing changes to core architecture (database schema, auth flow, payment flow).
- When introducing a new domain term, add it to `GLOSSARY.md` first.
- When making a significant architectural decision, record it as a new ADR in `docs/adr/`.
