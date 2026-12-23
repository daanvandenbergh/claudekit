## Agent Store (.agentstore/)

The agents' own folder: temporary files, plus the few notes and state files a future session will reuse.
It only helps while it is small: every leftover file is noise for the next agent.

- **Start at `.agentstore/INDEX.md`** and open only what your task needs. Never read the store in bulk.
- **Temporary files** (screenshots, logs, renders, dumps, drafts, raw reviews) go in your session's scratch
  dir, or in the gitignored `.agentstore/tmp/<job>/` when other sessions need them. A repeated run replaces
  the last one's output: write the verdict down as text, never keep a folder per round.
- **Delete your `tmp/<job>/` before your final reply.** Never defer that to `TODO.md`. First move what lasts to
  its real home: code, docs, or a durable note here. Job not finished? Put what the next session needs in a
  durable note too. Nothing outside `tmp/` may cite a path inside it.
- **Everything else here is durable**, so it must be something a future session needs and cannot get from the
  code, git, the docs or by re-running a command. Commit it, in a folder named by lasting topic (`memory/`,
  `seo/`), never by phase, date, round or session, with one line in `INDEX.md`: path, what it is, when to
  read it.
- **Files a skill, script or rule owns** (state, ledgers, `active_sessions/`) follow their owner's rules on
  format and git. Never prune or reword them by hand; index their folder, not each file.
- **Correct a note in place.** Search before you write, and replace the outdated statement instead of adding a
  second one. Keep its reason, date and conditions. Never re-summarise notes wholesale.
- **Sweep when you write here:** delete any `tmp/<job>/` with no change in 14 days and no live claim. Over 1 GB
  or 5,000 files in the store: tell the user and suggest `/claudekit-compact-agentstore`.
