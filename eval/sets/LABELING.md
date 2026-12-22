# Task-type labels for AIdeal

Each message is what a person types into ChatGPT, Claude or Gemini before pressing send. Label it with the ONE type that best describes the work the user is asking for:

- short: a quick factual question, a definition, a one-step calculation or conversion, small talk or a greeting. The answer is a sentence or two.
- summary: shorten or condense text the user provides (TL;DR, key points, "what does this say").
- writing: write, rewrite, edit, proofread, translate or change the tone of text (emails, posts, letters, wishes, CVs, essays).
- code: write, fix, explain or convert code, formulas (Excel/Sheets), regex, SQL, shell commands, config, error messages and stack traces.
- analysis: think something through: compare options, decide, plan, diagnose causes, multi-step math or word problems, explain a non-trivial "why/how", pros and cons, strategy.
- unclear: too vague to tell what is wanted, with no context (e.g. "תמשיך", "?", "ok and now", "עוד אחד").

Rules for mixed cases: code beats everything when there is code, a formula or an error trace to work on. "Translate" is writing. A single arithmetic operation is short; a word problem with several steps is analysis. Summarizing + "what should I do" is analysis.

Pasted text: write {paste:he:N} or {paste:en:N} where the user would paste a long Hebrew or English text of about N characters (N between 300 and 6000). Use it in some messages, never as the whole message.
