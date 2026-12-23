# Collaborative document editor

**Live product:** <add Render URL>
**Walkthrough video:** <add public video link>
**Source folder:** <add Google Drive link>
**Test accounts:** ana, bruno, carla (picked from a selector, no password; simulated login)

## Run locally
Node 20+: `npm install`, `npm test`, `npm start`, then open http://localhost:3000.

## Included
Source code, automated test, README.md, ARQUITETURA.md, NOTAS_IA.md (the last three in Portuguese).

## Working
- Create, rename, format (headings, bold, italic, underline, lists), autosave, reopen
- Import .txt, .md and .docx (up to 1 MB) as a new document
- Share by user, owned and shared documents listed separately, server-side access checks

## Incomplete / out of scope
Real authentication, real-time editing, comments, version history, revoking access, deleting documents.
Concurrent saves: last write wins. Imported images, tables and links are dropped.

## Next 2-4 hours
Real login, overwrite protection, revoke access, delete documents.

## Architecture
Express serves the API and a no-build JavaScript front end. Quill stores Delta JSON, not HTML.
Postgres in production, PGlite locally, same SQL.

## AI workflow
Claude wrote the code, test and docs, ran the browser checks and recorded the captioned video.
Verification: 1 automated API test and 13 scripted browser checks, run locally.
<add: what you reviewed, changed or rejected>
