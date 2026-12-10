# LIFE-MUSIC-001 and LIFE-WATCH-001 — Music Journal and Watch & Read Tracker

**Feature IDs:** LIFE-MUSIC-001, LIFE-WATCH-001
**Version:** v0.1.1
**Date:** 2026-12-10
**Owner:** Rory
**Author:** Claude
**Status:** Draft, built for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)

---

## Product Overview

LifeOS is a frontend-only personal workspace (DEC-030). The owner loves music (especially open-source, ad-free listening) and anime, manga, manhwa and similar series. Both are personal lists with a status, a rating and a "what next" view, so they share one design: a **shelf**.

## Overview

| Shelf | Route | Kinds | Progress |
|---|---|---|---|
| Music | `/dashboard/music` | Album, artist, song, playlist | None |
| Watch & Read | `/dashboard/watch` | Anime, donghua, drama (episodes); manga, manhwa, manhua, light novel (chapters); film (none) | Episodes or chapters done, and the total when known |

Each shelf has two tabs: **Next up** (suggestions) and **Library** (everything, filtered and sorted).

## Objective

Remember what you loved, keep your place in long series, and always have a good answer to "what next?" without an account, ads or tracking.

## Success Metrics

| Metric | Target |
|---|---|
| Steps to record one more episode or chapter | One click from Next up or the library |
| Suggestions with a stated reason | 100% |
| Data sent off the device | None; nothing is looked up online |

## Target Users

The workspace owner.

## Scope

In scope: add, edit, delete (with Undo); status; rating 1–5; progress; "+1 episode/chapter" and "Listened today" with Undo; suggestions; filters and sorting; backup and restore; search entry (Ctrl+K); show or hide in Settings.

Out of scope: looking up titles, cover art or episode counts from online databases; streaming or playing music; downloading from YouTube or other social sites (against those sites' terms, and not possible without a server); MP4-to-MP3 conversion and transcription (owner chose "Not now"; recorded for the roadmap).

## Domain Model

| Field | Notes |
|---|---|
| title, kind | Required |
| creator | Artist, studio or author |
| genre | Free text; used by the genre rule |
| status | Music: Listen next, On repeat, Listened, Not for me. Watch & Read: Watching / reading, Plan to watch / read, On hold, Completed, Dropped |
| rating | 1–5 or none; hidden while on the want list |
| progress, total | Whole numbers; progress is capped at total |
| lastTouched | Local date of the last listen, episode or chapter |
| where | A service, a shelf at home, or a web link (opened in a new tab only if it starts with http or https) |
| notes, tags | Free text |

## User Flow

1. The user opens Music or Watch & Read from the sidebar (Life group) or Ctrl+K.
2. Next up shows up to five suggestions, each with its reason and one action.
3. **+1 episode / +1 chapter** adds one, sets today as last watched or read, and marks the series Watching / reading. Reaching the total marks it Completed and the toast reminds you to rate it from the library. A total of 0 counts as unknown.
4. **Listened today** (music) sets today as last listened; a Listen next item becomes Listened.
5. Every change shows a toast with Undo. Undo reverses that one step only while the item still shows its result, so undoing an older step after newer ones changes nothing.

## Features and Functional Behavior

Suggestion rules, applied in order; an item appears once; five at most.

| Rule | Picks | Reason shown |
|---|---|---|
| S1 Continue | Series in progress and not finished, most recently touched first (two at most) | "Episode 7 of 12 is next; last watched or read 3 days ago" |
| S2 Up next | Want-list items, oldest first (two at most) | "On your plan-to-watch list since 1 Oct" |
| S3 Your genre | A want-list item in a genre averaging 4+ over two or more rated items (want-list items do not count) | "You rate Fantasy 4.5 on average" |
| S4 Revisit | Completed, in progress or on hold; rated 4–5; not touched for 60 days or more; longest gap first | "You rated it 5/5; last listened to 3 months ago" |

## Permissions Model

Not applicable: no accounts.

## System Constraints and Business Rules

- Rows restored from a backup are cleaned: unknown status becomes the want list, bad numbers become 0 or unknown, a total of 0 becomes unknown, progress above the total is lowered to it, bad dates become none.
- Example items have invented titles, so they are not recommendations.

## Requirements

**Scenario: keep my place in a series**
Given an anime at episode 6 of 12
When the user selects +1 episode
Then it shows episode 7 done and Next up reads "Episode 8 of 12 is next"; Undo restores episode 6.

**Scenario: add a manhwa**
When the user adds a manhwa, Watching / reading, 12 chapters done
Then the library shows "12 chapters" and the status.

**Scenario: record a listen**
Given an album on Listen next
When the user selects Listened today
Then it becomes Listened, with today as last listened.

## Edge Cases and Observations

- A series with no total never counts as finished by itself; the user marks it Completed.
- Lowering the total below progress lowers progress to the total.

## Future Enhancements

- Optional on-device media tools (MP4 to MP3, transcription of the owner's own files).
- Optional cover images chosen by the owner.

## Test Traceability

| Requirement | Tests |
|---|---|
| Rules S1–S4, order, limits, example data | TC-SH-001..007 (unit, `shelfSuggestions.test.ts`) |
| +1 episode with Undo, Undo order | TC-SH-E01, TC-SH-E04 |
| Add a manhwa | TC-SH-E02 |
| Record a listen | TC-SH-E03 |

## Standards readiness

- ISO 27001 / SOC 2 / DPTM: personal taste data stays on the device; web links open with `noopener`; nothing is fetched.
- ISO 9001: requirements have IDs and tests; reviewed by a separate agent before merge.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.1 | 2026-12-10 | After independent review: Undo order, total of 0, restore caps progress, S4 includes on hold, rating wording matches the app. |
| v0.1.0 | 2026-12-10 | Created. Owner chose a music journal; asked for an anime, manga and manhwa tracker; no emoji anywhere. |
