# Difficulty rubric (one rule for every labeler)

Label each message with the LEAST powerful kind of AI chat model that would give a fully good answer, the first time,
to a typical user who sent exactly this message. Judge the work asked for, not how important or polite it sounds.
Placeholders like {paste:en:3000} mean the user pasted about 3000 characters of text there; {code:js:40} means 40 lines of code; {table:N} a table.

- simple: a fast, light model (like a small "mini" or "flash" model) does it fully well.
  A fact, a definition, a conversion, a one-step calculation, a short message or email with an obvious content,
  a simple rewrite or translation of plain text, summarizing plain text, a one-line formula or regex, a short
  standard code snippet, explaining a common error.
- medium: needs a capable regular model, but no long step-by-step reasoning.
  A solid CV or cover letter, a normal function, script or SQL query with a few parts, explaining a concept well,
  a trip or study plan, a typical pros/cons comparison, editing a long text while keeping its meaning, a summary
  that must catch specific details, a polite but delicate email, a standard database schema.
- hard: a regular model often gets it wrong or shallow; a reasoning model ("thinking", "deep think") or the strongest
  model clearly does better.
  Tricky multi-step math, logic or probability puzzles; debugging an intermittent, concurrency, memory or
  "only sometimes" bug; system or architecture design with tradeoffs; a decision with many interacting constraints
  or numbers (money, law, schedules); scheduling or optimization with constraints; rigorous proof; a large
  refactor or a complete app; legal or contract review that must not miss anything; translation that must keep
  rhyme and meter; long or literary creative writing.

Tie-breakers:
- Words like "carefully", "in detail", "step by step", "urgent", "important" do not by themselves raise the level.
- Length alone does not raise the level: a long paste with a simple request ("summarize") stays simple or medium.
- If torn between two levels, ask: would a typical user notice a worse answer from the lower one? If yes, pick the higher.
- Unclear or context-less messages ("continue", "another one"): label them simple.
