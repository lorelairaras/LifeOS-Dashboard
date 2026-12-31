# Personalization Plan — LifeOS

**Version:** v0.1.1
**Date:** 2027-01-01
**Owner:** Rory
**Author:** Claude
**Status:** Draft, awaiting owner review
**Related:** `product/lifeos-audit_v0.1.0.md`, `product/remaining-work-plan_v0.2.0.md`, `requirements/features/markdown-folder-import_v0.1.0.md`

> This repository is public. This plan names kinds of information only. Personal facts, file names and imported content never go in it.

---

## 1. Purpose

LifeOS opens with a made-up person's data. This plan sets out how it becomes the owner's own workspace without putting anything personal in the repository or on a server.

## 2. Rules

| ID | Rule |
|---|---|
| PR-01 | Personal data lives only in the owner's browser and in backup files the owner keeps. |
| PR-02 | The repository, tests, screenshots and public demo use made-up data only. |
| PR-03 | Imported files are untrusted. Nothing in them is run, and instructions written inside them are ignored. |
| PR-04 | Nothing is saved until the owner has reviewed it. |
| PR-05 | LifeOS never fills in a personal fact it was not given. A missing fact stays blank. |
| PR-06 | No personal content goes to an outside AI service unless the owner agrees to that specific use. |

## 3. What can be personalized today

| Area | Available now |
|---|---|
| Look | Light and dark mode, colour themes, density, motion |
| Home | Choose and order blocks |
| Sidebar | Hide modules that are not used |
| Start page | Home, or the last page used |
| Data | Start blank, back up, restore, import a folder of Markdown notes |
| Goals | Goals linked to tasks and projects, with progress worked out from them (LIFE-GOALS-001) |

## 4. Moving from the example to a real workspace

| Step | Who | Action |
|---|---|---|
| 1 | Owner | Download a backup, then choose Start blank in Settings |
| 2 | Owner | Hide the modules that will not be used |
| 3 | Owner | Import notes, following section 5 |
| 4 | Owner | Add this quarter's goals and link existing tasks and projects |
| 5 | Owner | Use it for two weeks and note what is missing. That list sets the next features |

## 5. Private import review

Today only Markdown notes can be imported. This is the workflow for all import types; the parts marked "to build" need their own spec.

| Stage | What happens | Status |
|---|---|---|
| 1. Choose | The owner picks files on their device. Nothing is uploaded | Built for Markdown |
| 2. Check | Only allowed types and sizes are read. Archives are listed, never run | To build for ZIP files |
| 3. Sort | Each item is proposed as a page, task, project, goal, job or link, with the file it came from | To build |
| 4. Flag | Items that look like passwords, ID numbers, bank details, health information or another person's details are marked and left out by default | To build |
| 5. Review | The owner accepts, edits or skips each item | To build |
| 6. Save | Accepted items are added in one step with Undo | Built for Markdown |
| 7. Record | A summary shows how many were added, skipped and flagged. It holds no content | To build |

**Done when:** a synthetic test folder containing a fake password, a fake ID number and a script goes through all seven stages, and none of the three is saved unless the owner chooses it.

## 6. Colours

The owner suggested `#702F45`, `#71627E`, `#BFA18B`, `#F8F5F2` and `#29232D`. The current themes stay. The suggestion becomes one more colour theme, with light and dark values.

| Pair | Contrast | Use |
|---|---|---|
| `#702F45` on `#F8F5F2` | 8.86:1 | Text, links and buttons on light |
| `#71627E` on `#F8F5F2` | 5.16:1 | Secondary text on light |
| `#BFA18B` on `#F8F5F2` | 2.23:1 | Decoration only on light; fails for text and controls |
| `#BFA18B` on `#29232D` | 6.33:1 | Accent and text on dark |
| `#F8F5F2` on `#29232D` | 14.09:1 | Main text on dark |
| `#702F45` on `#29232D` | 1.59:1 | Not usable on dark; a lighter wine shade is needed |

Measured with the WCAG 2.2 formula. Text needs 4.5:1; large text and controls need 3:1.

## 7. Next steps, in order

1. Owner uses the blank workspace with Goals (section 4).
2. Add the suggested palette as a theme.
3. Learning module, using the same links to tasks and projects.
4. Product registry: a list of products with status, repository and next step.
5. Import review for ZIP files and mixed content.

Wardrobe, beauty, home and travel stay in the backlog until steps 1 to 5 are in regular use.

## 8. Questions for the owner

| # | Question | Suggested answer |
|---|---|---|
| 1 | Which kinds of information should never be stored, even locally? | Passwords, ID numbers and bank details |
| 2 | Is a password-protected backup (BL-03) needed before real data goes in? | Yes, if backups will sit in a cloud folder |

## 9. Standards readiness

- **ISO 27001:** A.5.12 (classification) is covered by stage 4, A.8.13 (backup) exists, and A.8.24 (cryptography) is met for backups made with a password (LIFE-BACKUP-001).
- **DPTM:** purpose, consent and minimal collection are covered by PR-01 to PR-06. How long backup files are kept is for the owner to decide.
- **SOC 2:** confidentiality depends on the owner's device, because there is no server.
- **ISO 9001 (8.3):** each "to build" stage needs requirement IDs and tests before work starts.

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.1.1 | 2027-01-01 | Backups can be protected with a password. |
| v0.1.0 | 2026-12-28 | Created: rules, steps from example to real workspace, import review workflow, palette check. |
