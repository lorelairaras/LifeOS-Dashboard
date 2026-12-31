# LIFE-BACKUP-001 — Password for the Backup File

**Feature ID:** LIFE-BACKUP-001 (backlog item BL-03, security item SEC-A2)
**Version:** v0.1.0
**Date:** 2027-01-01
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Same section order as the other feature specs

---

## Product Overview

A LifeOS backup holds everything the owner wrote, including job applications and budget entries. Until now it was always readable text, so anyone who found the file could read it. The owner can now lock the file with a password.

## Objective

A backup kept in a cloud folder or on a USB drive cannot be read without its password.

## Scope

| ID | Requirement |
|---|---|
| FR-BACKUP-01 | Settings offers a backup protected with a password, next to the ordinary backup, which stays as it is. |
| FR-BACKUP-02 | The password has at least 15 characters and is typed twice. A few characters or one word typed over and over is refused. The form says that LifeOS cannot recover it. |
| FR-BACKUP-03 | The protected file shows no record, list name or date from the workspace. |
| FR-BACKUP-04 | Restoring a protected file asks for its password, then asks for confirmation as before. |
| FR-BACKUP-05 | A wrong password, or a damaged or changed file, changes nothing in the browser and says so. |
| FR-BACKUP-06 | Ordinary backups, including older ones, still restore without a password. |
| FR-BACKUP-07 | The password is never stored, sent, logged or written to the file. |

Out of scope: a reminder to make backups, automatic backups, and encryption of the data kept in the browser.

## How the file is protected

| Part | Choice | Why |
|---|---|---|
| Encryption | AES-256-GCM | Hides the content and notices any change to it |
| Password to key | PBKDF2 with SHA-256, 600,000 rounds, new random salt for each file | Built into the browser, and the round count OWASP gives for it. Slows down guessing. OWASP prefers Argon2id, which browsers do not include |
| Password length | 15 characters or more, no rules about symbols | Guided by NIST SP 800-63B-4, which is written for sign-in passwords |
| Code | The browser's built-in Web Crypto | Free, no new dependency |

The file is JSON with `app`, `version: 2` and a `protected` part: `iterations`, `salt`, `iv` and `data`. Older copies of LifeOS refuse it with "This file is not a LifeOS backup" and change nothing.

## Known limits

- A forgotten password cannot be recovered. The file is then useless.
- The password protects the file only. Data in the browser is still readable by anyone who can use the browser profile.
- LifeOS cannot tell a wrong password from a damaged file, so the message mentions both.
- The password is not compared with a list of common passwords, which NIST asks for. Only a few characters or one word typed over and over is refused, so "passwordpassword1" is accepted.
- A protected file that was cut short is refused after the "Restore this backup?" step, not before it. Nothing changes.
- The file size and the date in its name stay visible.
- Protection needs a secure address (https or localhost). Elsewhere LifeOS says so before a password is typed, and points to the ordinary download.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-BACKUP-01, 04 | TC-BACKUP-E01 |
| FR-BACKUP-02 | TC-BACKUP-U09, E02, E06, E07, E10 |
| FR-BACKUP-03, 07 | TC-BACKUP-U01, U02, E01 |
| FR-BACKUP-07: never sent or logged | Checked by reading the code in review, not by a test |
| Other devices and browsers | TC-BACKUP-U07, U08, E09 |
| Closing the form, or starting something else, in the middle | TC-BACKUP-E05, E08 |
| FR-BACKUP-05 | TC-BACKUP-U03, U04, U05, E03 |
| FR-BACKUP-06 | TC-BACKUP-U06, TC-DP-004, TC-GOAL-E10 |
| Accessibility and small screens | TC-BACKUP-E04 |

## Standards readiness

| Standard | Effect |
|---|---|
| ISO 27001 A.8.13, A.8.24 | Closes SEC-A2 for backups made with a password. An audit would also ask for a written rule on when a password is required and how it is kept |
| SOC 2 confidentiality | Protected backups can be kept outside the device |
| DPTM | Supports protection of personal data. How long backups are kept is still not decided |
| ISO 9001 8.3 | Requirements mapped to tests |
| WCAG 2.2 AA | Labelled fields, errors tied to fields, pasting and password managers allowed (3.3.8) |

This specification and the test log can be generated without approval. The owner approves the minimum password length and whether protection stays optional.

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2027-01-01 | Created. |
