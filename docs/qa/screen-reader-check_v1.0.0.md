# Screen Reader Check: LifeOS

**Version:** v1.0.0
**Date:** 2027-01-01
**Author:** Rory (drafted by Claude)
**Status:** Ready to use. Not done yet
**Standards reference:** Web Content Accessibility Guidelines 2.2, level AA

---

## Why a person must do this

Automatic tests check names, contrast, sizes and keyboard use on every screen. They cannot hear whether what a screen reader says makes sense. Only a person can answer that. The best person is someone who uses a screen reader every day. Anyone else can still find the large faults with these steps.

**Time:** about 20 minutes.

## Before you start

| On | Screen reader | Start and stop | Next heading | Next item |
|---|---|---|---|---|
| Windows | NVDA, free, from nvaccess.org | Ctrl + Alt + N, and Insert + Q | H | Tab |
| Mac | VoiceOver, already there | Command + F5 | Control + Option + Command + H | Tab in Chrome, Option + Tab in Safari |
| iPhone | VoiceOver, already there | Settings, Accessibility, VoiceOver | Turn two fingers until you hear "Headings", then swipe down | Swipe right |

1. Open LifeOS in a private window, so that only example data is there.
2. Use the keys in the table, not the mouse. On an iPhone, skip steps 8 and 9. Looking away from the screen helps.

## Steps

Write **Yes**, **No** or **Not sure** for each. For No, write what you heard.

| # | Do this | You should hear | Answer |
|---|---|---|---|
| 1 | Open the home screen and go to the next heading a few times | The name of each section | |
| 2 | Go to the next item from the top of the page | "Skip to main content", then each item in the side list by name | |
| 3 | Open Tasks, and add a task without a title | Which field is wrong, and why | |
| 4 | Give it a title and save | That the task was created, and where you are now | |
| 5 | Delete the task, then press Undo | The question before deleting, then that it is back | |
| 6 | Show tasks as a board, and move a card with its Move button | The list of columns, then the column it moved to | |
| 7 | Open a page and go into the text | "Page text", then the text itself | |
| 8 | In an empty line type / and press the down arrow | The name of each kind of block | |
| 9 | Select some words | That there are buttons for the selected text, each with a name | |
| 10 | Go to the next item after the text | The next item after the text | |
| 11 | In Settings, change the theme | Which choice is now on | |
| 12 | Go offline, then online again | A message for each | |

## Result

| Who | Date | Screen reader and browser | Yes | No | Not sure |
|---|---|---|---|---|---|
| | | | | | |

Each "No" becomes an entry in the bug fix log. The requirement LIFE-NFR-002 counts as checked when all steps for that device are Yes, or each No is repaired.

## Changelog

| Version | Date | Change |
|---|---|---|
| v1.0.0 | 2027-01-01 | Created. |
