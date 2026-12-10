# LIFE-FOOD-001 — Food Tracker and Next-Up Recommendations

**Feature ID:** LIFE-FOOD-001
**Version:** v0.1.1
**Date:** 2026-12-10
**Owner:** Rory
**Author:** Claude
**Status:** Draft, built for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)

---

## Product Overview

LifeOS is a frontend-only personal workspace (DEC-030). The owner loves food and wants one place to remember what they enjoyed, what they want to try, what they ate, and what to have next.

## Overview

The Food module has three parts:

1. **Favourites and want-to-try:** dishes, restaurants and recipes, each tried (rated) or wanted.
2. **Meal log:** what was eaten each day, with the food groups it covered.
3. **Next up:** suggestions for what to eat or cook next, worked out from the owner's own data on this device.

## Objective

Make good food easy to remember and repeat, turn the want-to-try list into meals, and keep the week varied without counting calories.

## Success Metrics

| Metric | Target |
|---|---|
| Want-to-try items that become tried | Visible on the page (count tried this month); no fixed target |
| Suggestions with a stated reason | 100% |
| Data sent off the device | None |

## Target Users

### Primary Users

The workspace owner.

### Secondary Users

Not specified.

## Scope

### Functional Scope Summary

In scope: food entries (create, edit, rate, delete with Undo), meal log by day, a 7-day food-group view, rule-based suggestions, backup and restore, search.
Out of scope: calories and nutrients, photos, maps, restaurant search, AI suggestions (roadmap R7), shopping lists.

Calories are left out on purpose: the expansion plan asks for routines "without encouraging unnecessary pressure or compulsive tracking".

## Domain Model

| Record | Fields |
|---|---|
| Food entry (`food`) | name, kind (dish, restaurant, recipe), cuisine, status (tried, want), rating 1–5 or none, times had, last had (date), where (place or source), notes, tags |
| Meal (`meals`) | date, meal (breakfast, lunch, dinner, snack), what, food entry link (optional), food groups (vegetables, fruit, protein, grains, dairy, treat) |

Logging a meal that links to a food entry adds one to its "times had", sets "last had" to the meal's date, and marks a want-to-try entry as tried.

## User Flow

1. The user opens **Food** from the sidebar (Life group).
2. The **Next up** tab shows up to five suggestions, each with its reason and a **Log it** action.
3. **Favourites** lists entries with filters (kind, tried or want) and sorting (rating, last had, name).
4. **Meal log** shows the last 7 days with a food-group strip, and **Log a meal**.

## Features and Functional Behavior

Suggestion rules, applied in this order. No entry is suggested twice; at most five are shown.

| Rule | Picks | Reason shown |
|---|---|---|
| R1 Want to try | Want entries, oldest added first (at most two) | "On your want-to-try list since 3 Nov" |
| R2 Missed favourite | Tried entries rated 4 or 5, not had for 21 days or more, longest gap first | "You rated it 5/5 and last had it 6 weeks ago" |
| R3 Favourite cuisine | The best-rated entry of a cuisine averaging 4 or more when no entry of that cuisine (rated or not) was had in the last 14 days | "You rate Thai 4.5 on average and haven't had it in 2 weeks" |
| R4 Balance | When a food group (vegetables, fruit, protein) appears on fewer than 3 of the last 7 days, the best-rated entry tagged with that group | "Vegetables on 1 of the last 7 days" |

When there is no data yet, Next up explains how suggestions work and offers **Add food**.

## Permissions Model

Not applicable: no accounts.

## System Constraints and Business Rules

- Rating is a whole number 1–5, or none for want-to-try entries.
- A meal needs a date and a description; food groups are optional.
- Dates use the device's local day (same as Today).
- Suggestions are computed on the device each time the page opens. Nothing is sent anywhere.

## Requirements

### 1. Food entries

**Scenario: add a want-to-try dish**
When the user adds "Khao soi", kind dish, cuisine Thai, status want
Then it appears under Favourites filtered to Want, and in Next up as R1.

**Scenario: delete with Undo**
When the user deletes an entry and selects Undo
Then the entry returns unchanged.

### 2. Meal log

**Scenario: log a suggested dish**
Given Next up suggests a want-to-try entry
When the user selects Log it and saves
Then a meal is added for today, the entry becomes tried with times had 1, and it leaves R1.

### 3. Suggestions

**Scenario: missed favourite**
Given a tried entry rated 5 last had 40 days ago
Then Next up shows it with "last had it 5 weeks ago".

**Scenario: balance**
Given vegetables were logged on 1 of the last 7 days and an entry is tagged vegetables
Then Next up shows that entry with "Vegetables on 1 of the last 7 days".

## Edge Cases and Observations

- A meal whose linked entry was deleted keeps its text and still shows in the log.
- Removing a logged meal takes it off its dish: one time fewer, and "last had" moves back to the latest other linked meal when this meal set it. Undo puts both back.
- Undo of "Log meal" restores the dish exactly only if nothing changed it since; otherwise it takes just that meal off.
- Two entries with the same name are allowed (e.g. the same dish at two places).
- R3 ignores cuisines with fewer than two rated entries, so one meal does not define a favourite cuisine.

## Future Enhancements

- Meal ideas for the week from Next up.
- Optional AI suggestions, on-device or with explicit consent (R7).
- Recipes as pages with ingredients.

## Test Traceability

| Requirement | Tests |
|---|---|
| Suggestion rules R1–R4, ordering, limits | TC-FD-001..008, TC-FD-010 (unit, `foodSuggestions.test.ts`) |
| Entries, Undo | TC-FD-E01 |
| Log it from Next up | TC-FD-E02 |
| Backup includes food and meals | TC-FD-009 (unit) |

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.1 | 2026-12-10 | After independent review: R3 two-week check covers every entry of the cuisine; meal removal and Undo behaviour defined; test file name corrected. |
| v0.1.0 | 2026-12-10 | Created. Owner chose "Both": enjoyment log first, with a simple meal log. |
