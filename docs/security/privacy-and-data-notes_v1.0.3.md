# Privacy and Data Notes — LifeOS

**Version:** v1.0.3
**Date:** 2027-01-01
**Author:** Rory (drafted by Claude)
**Status:** Draft, awaiting owner approval
**Supersedes:** privacy-and-data-notes_v1.0.2.md (in `docs/archive/security/`)
**Standards reference:** ISO 27001 (A.5.12, A.5.34, A.8.13, A.8.24), DPTM, SOC 2 (CC6, confidentiality)

---

## 1. Overview

LifeOS runs entirely in the browser (DEC-030). There is no account, server or database, and no analytics. What you write stays on your device unless you download a backup or export a page.

## 2. What is stored, and where

| Data | Where | Sensitivity |
|---|---|---|
| Pages, tasks, projects, goals, prompts, daily notes, weekly review | Browser local storage | Depends on what you write |
| Job applications | Browser local storage | Medium |
| Budget entries | Browser local storage | High |
| Habits, food, meals, music, watch and read, saved links | Browser local storage | Low to medium |
| Theme, density, sidebar, home layout, start page | Browser local storage | Low |
| Scroll positions | Browser session storage, cleared when the tab closes | Low |

Anyone who can use your browser profile can read this data. It is not encrypted by LifeOS.

## 3. What leaves the device

| Event | What is sent |
|---|---|
| Opening the site | GitHub Pages receives a normal web request (IP address, browser type, time) |
| Opening a saved link | The other site receives a normal visit, without the LifeOS address |
| Showing a picture, video or sound added to a page by web address, also when it came along with copied text | The site that holds it receives a request each time the page opens, without the LifeOS address |
| AI | Nothing. The app has no AI feature and reads no keys |

## 4. Backups

A backup is a `.json` file with everything you wrote. The ordinary file is readable text, so keep it somewhere private. **Set a password** in Settings makes a locked copy, which is the one to use for a cloud folder or a USB drive. LifeOS never stores the password and cannot recover it. Keep only the backups you need and delete old ones.

## 5. Your controls

| Want to | Use |
|---|---|
| See or take your data | Settings, Download a backup |
| Keep a copy others cannot read | Settings, Backup with a password |
| Move to another browser | Restore from a backup |
| Remove everything | Settings, Start blank, or clear the site's data in the browser |

## 6. Rules for developers

1. Never commit personal data, backups or keys.
2. Tests, screenshots and sample data use made-up content.
3. Never put a secret in a `VITE_` variable: Vite copies it into the public files.
4. Do not write record content to the console or into error messages.
5. Any new outside request needs an entry in section 3 before it ships.

## 7. Standards readiness

| Gap | Standard | Severity | Next step |
|---|---|---|---|
| Using a password for backups is a choice, and no written rule says when it is required | ISO 27001 A.8.24, SOC 2 confidentiality | Low | Owner decides |
| A picture by web address is loaded without asking | DPTM, ISO 27001 A.5.34 | Low | Owner decides: accept it, or ask before loading |
| No retention period for backup files | DPTM | Low | Owner decides |
| No incident response note | ISO 27001 A.5.24 | Low | Short note if certification is pursued |

## Changelog

| Version | Date | Change |
|---|---|---|
| v1.0.3 | 2027-01-01 | Requests were measured (TC-PRIV-E01 to E03). Video, sound and copied text added to section 3. |
| v1.0.2 | 2027-01-01 | A backup can be protected with a password (LIFE-BACKUP-001). |
| v1.0.1 | 2026-12-28 | AI prompt improvement and its key path removed. |
| v1.0.0 | 2026-12-28 | Rewritten for the browser-only app. The Supabase, Vercel and login sections no longer applied. |
| v0.2.0 | 2026-06-08 | Added Supabase data handling. |
| v0.1.0 | 2026-06-03 | Created. |
