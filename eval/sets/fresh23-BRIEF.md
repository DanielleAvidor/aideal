# Writing a fresh test set for AIdeal (26 Dec 2026)

AIdeal is a Chrome extension. As a person types in ChatGPT, Claude or Gemini, it recommends which model and reasoning
level to use for that message. You are writing test cases with the right answer decided by you, as a careful user.
You must NOT look at AIdeal's code, tests or other test sets, and must not run anything: this set has to be written
blind, before any code runs on it. You only need this brief and /tmp/qa23/DIFFICULTY-RUBRIC.md.

Write 30 user messages, 10 per site (chatgpt, claude, gemini), in the domains given in your task. Make them truly
different: task kinds (facts, translation, emails, CVs, code snippets, debugging, architecture, math or logic,
data analysis, contracts, creative writing, planning, summaries of pasted text...), lengths (one line up to a pasted
paragraph or a few lines of code), difficulty (about 1/3 simple, 1/3 medium, 1/3 hard), and about 1/3 in Hebrew.
Write them the way real people type (typos, lowercase, missing punctuation are fine), not like test cases.

Levels: light / advanced / deep. The options on the paid plans:
- chatgpt (Plus): 6.2 Sol Light = light, 6.2 Sol Medium = advanced, 6.2 Sol High = deep
- claude (Pro): Haiku 5.5 = light, Sonnet 5.6 = advanced, Opus 5.6 = deep
- gemini (Google AI Pro): Auto = light, Helium = advanced, Neon = deep

What each preference promises (settings page wording):
- best ("Best fit for the task"): the level the task needs, on the strongest model at that level.
- balance (default): a light model for simple tasks, a strong one when needed, saving when quota is low.
- savings: the lowest level that is enough for the task.

Use the rubric to judge how much each task needs (simple ~ light, medium ~ advanced, hard ~ deep), then the level
each preference should pick. Label honestly as a careful user would.

Save /tmp/qa23/bNN/scenarios.json (NN = your two-digit number):
[{"id":"bNN-c01","site":"chatgpt","message":"...","need":"simple|medium|hard","expect":{"best":"light|advanced|deep","balance":"...","savings":"..."},"why":"one short line"}, ...]
ids: c01-c10 chatgpt, a01-a10 claude, g01-g10 gemini. Messages may contain \n for new lines. Make sure the file is
valid JSON (check it with `python3 -c "import json;json.load(open('...'))"`, the only command you may run).

Final message: one line saying the file is written, with how many simple / medium / hard and how many in Hebrew.
