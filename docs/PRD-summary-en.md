# AIdeal: product summary

*One-page English summary of the [full PRD (Hebrew)](PRD.md). Danielle Avidor, product owner. 29 Dec 2026, extension 1.0.24.*

**Release status:** 1.0.17 is live in the Chrome Web Store. 1.0.24 is the update I'm submitting: it fixes the bugs 20 simulated users and two bug sweeps found. The hard-task miss is still 11 of 97 and 9 of 99 on two sets written before any tuning, above the 5% guardrail; I chose to ship because 1.0.17 is worse on both (19 of 97, 13 of 99). From 1.0.24 the release gate has two steps, set on 29 Dec after the 1.0.24 numbers were known: an update to the store needs no regression against the live version and no known severe bug; a public launch needs the 5% guardrail.

## Problem

AI chat apps now put several models and reasoning levels in one picker, each with its own allowance. Most people never touch it. Quick questions burn the strong model's small allowance, and hard tasks get a weak answer from the fast one. Built-in automatic choice doesn't explain itself, ignores how much allowance is left, and ignores what the user cares about.

## User and job to be done

**Primary user:** someone who uses ChatGPT, Claude or Gemini several times a day on a paid plan with several models and a quota.

**Job:** "Right before I send a message, tell me whether the model I'm on fits, so I get a good answer without wasting the strong model's allowance."

## Solution

A Chrome extension that shows a small badge above the message box: the task type, the recommended model for the user's plan and preference (savings, balance or best fit), a one- or two-word reason, and a Switch button. The message is read on the user's computer and never leaves it.

## Principles

1. **Inside the tool already chosen.** It never suggests moving to another company.
2. **Suggest, don't decide.** The badge never blocks sending. Automatic switching exists only as an opt-in setting, and never on Claude, as a conservative reading of Anthropic's consumer terms on automation.
3. **Explain in a word or two.**
4. **Private by default.** One permission (`storage`), no network code.
5. **Honest about estimates.** Quota is shown as an estimate; an unclear task gets "?" instead of a guess.

## Scope

**In v1:** three sites, five task types and three difficulty levels detected on-device, a decision table built from public benchmarks, a settings page, a "Check this page" diagnostic, Hebrew and English.

**Out on purpose:** recommending another AI tool (feels like advertising), remote data (breaks the no-network promise), automatic switching by default, mobile apps, accounts and servers, prompt rewriting (no real-user demand yet).

## Key decisions and trade-offs

- **Rules first, a small model where rules run out.** Explainable and testable; the word lists alone collapsed from 96% to 62% on fresh data.
- **Too strong beats too weak.** Every attempt to cut "stronger than needed" raised "too weak" almost one for one, so the default leans strong.
- **Privacy over accuracy.** A server LLM would be more accurate; it would also break the core promise.
- **Claude is recommend-only** because of its consumer terms.

## Success metrics

| Metric | Target | Status |
|---|---|---|
| **North star:** times per week a user is stuck without quota on the model they need | Halve it after 2 weeks | Baseline collected in beta week 1 |
| **Guardrail:** hard tasks given a weaker model than needed | At most 5% | 11/97 on the new set's held half (1.0.22: 19); 3/30 and 13/53 on two older sets (1.0.22: 5 and 15): **improved, still failed**. 1.0.24 (same 11/97, 9/99 on fresh24) goes to the store as an update because the live 1.0.17 is worse (19/97, 13/99); the 5% bar now gates the public launch |
| Suggestions accepted (switch within 10 s, then send) | 30% | Beta |
| Users who understand why a model was suggested | 4 of 5 | Moderated sessions |
| Task type correct on a clean set, first run | 80% | 89/100 (heldout9), 78% (heldout10), synthetic |
| Exact model level per site and mode, clean set, first run | 85% in every cell | 64-85% on 300 new held-out cases from 10 new writers: 1 of 9 cells met (1.0.22: 63-81%). On the older qa40 set, now validation only: 81-89% |
| Outside users still using it after 2 weeks | 3 of 5 | Beta |

## Evidence so far

- **Validated:** detection on synthetic messages written by separate AI sessions; switching never changed the user's text in 1,996 real-Chrome runs; one real user's four notes, all shipped in 1.0.6.
- **Not validated:** that real users feel the problem strongly enough to install and keep it. That is the next milestone.

**Stop conditions:** if fewer than 30% of beta users hit a quota wall at least weekly, the focus moves from saving quota to answer quality. If most beta users don't switch models and don't want the suggestion, the idea is re-examined before more building.

## Strategy and risks

- **Biggest risk:** the vendors improve their own automatic choice. AIdeal's answer is what one vendor won't do: the same behaviour across three tools, a reason for every pick, and the user's preference and quota first. If built-in choice becomes good enough, the next bet is a quota coach across tools.
- **Site changes** can break switching until a new version; the badge then points to the picker, and "Check this page" shows what broke.
- **Distribution:** Chrome Web Store (unlisted for the beta, then public), AI-power-user communities in Hebrew and English. No business model in v1, on purpose.

## Roadmap

1. Done: feasibility and terms check, v1 on three sites, live-site check, red-team and code reviews, Chrome Web Store submission (25 Dec, unlisted).
2. **Next:** 2-week beta with 5 to 10 paid-plan users, honest reviews and screenshots, quota diary.
3. Then: blind A/B on answer quality, a local usage summary, site rules in a remote file (opt-in), public store listing.
