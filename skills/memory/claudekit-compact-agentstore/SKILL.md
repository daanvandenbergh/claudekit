---
name: claudekit-compact-agentstore
description: Clean up a project's .agentstore/ folder (agents' temporary files, state and memory) that has grown into noise, so future agents can use it again. Surveys the store, protects whatever code, docs, tools, skills or live sessions still use, saves the few lasting facts out of finished work, shows one deletion plan with sizes for approval, then deletes, removes duplicates and writes a short INDEX.md. Use when the user wants to compact, clean up, tidy, prune, shrink or organize the agentstore, says it is too big, messy or useless to agents, asks what in it can be deleted, or when it passed its size limit. Not for filing a new memory, and not for cleaning build output or caches outside .agentstore/.
user-invokable: true
argument-hint: "[--plan] [<subfolder>]"
---

# claudekit-compact-agentstore

The goal is a store an agent can actually use: few files, each worth reading, all findable from one index.
Freed disk space is a side effect.

**Delete first, condense last.** Bloat is nearly always raw output (screenshots, renders, logs, round after
round of reviews) around a small amount of knowledge. Remove the output whole. Do not summarise your way
through it: repeated rewriting strips the conditions and reasons that made a note useful.

**Most of a store has no undo.** Ignored and untracked files are in no git history. So nothing is deleted
before the user approves the plan, and an item you cannot classify is a question, never a deletion.

Arguments: `--plan` stops after step 4 and changes nothing. A subfolder limits the run to that part.

## 1. Look for live work

Read `.agentstore/active_sessions/`, list running agents, dev servers and daemons, and find what changed since
the oldest unfinished job began. A folder that a claim, process or unfinished job uses is **live**: leave it
whole and say so in the plan. A claim's age says nothing: check the project's plan, git log and running
processes. Then write your own claim, if the project uses them.

Look for an earlier decision about cleaning this store (`TODO.md`, docs, `.gitignore` comments). Follow its
conditions and exceptions, but check its commands before trusting them.

## 2. Measure

Note the UTC time first (`date -u +%FT%TZ`): the delete script skips whatever changed after it.
Work by folder, not by file. For each top-level folder, and one level deeper in the biggest: size, file
count, newest change, and whether git tracks, ignores or does not know it.

```sh
du -sh .agentstore/* | sort -rh
git ls-files .agentstore | cut -d/ -f1-2 | sort | uniq -c
git ls-files -o --exclude-standard .agentstore | cut -d/ -f1-2 | sort | uniq -c   # untracked, NOT ignored
git check-ignore -v .agentstore/*   # ignored, and by which line
```

Large store: give separate folders to parallel read-only subagents, with the table below.

## 3. Classify

Build the keep-list before the delete-list. Search the project's own files (source, scripts, CI, config,
docs, `CLAUDE.md`, skills, `TODO.md`, plans, other worktrees and symlinks) once per folder for its path,
including paths assembled in code (`join(store, "x")`), then classify by folder and kind of file. Notes inside
the store cite each other too, and search tools skip ignored files: list those with `find` and search them by
name. Open samples; never judge by name. First match wins:

| Class | Test | Action |
|---|---|---|
| Live | step 1 | leave |
| Used | code, a tool or a skill reads it as input or state, or a current doc sends the reader to it | keep. Output a tool only writes is not "used"; a mention in a finished plan or log is not either, and that record keeps its old path |
| Irreplaceable | no command brings it back: decisions, approvals, evidence, ledgers, licences, hand-made sources | keep, commit if untracked |
| Knowledge | a lesson or fact that code, git and docs do not hold | keep, or save as in step 5 |
| Regenerable | a named command recreates it: you ran it for one item, into your scratch dir | delete |
| Spent | output of finished work whose conclusion is recorded (name where), or a round a later one replaced | delete, keep the final round only if it is evidence |
| Unknown | none of the above proven | ask |

Easy to get wrong:
- Rejected or "done" lists can be live state that stops a tool from repeating work.
- Untracked is not worthless: the only copy of good notes is often untracked.
- Baselines and fixtures look like stale screenshots. Look for the test that reads them.
- One file type is rarely one class: among thousands of rendered images sit source photos and approval
  evidence. List a mixed folder's keepers by name before listing the rest.
- A tool that numbers its output may count existing folders. Keep the newest complete round.
- Age alone proves nothing, in either direction.
- Text can be bloat too: one-off scripts, patches, briefs and per-round notes of finished work are spent.
- Never reword, merge or prune security rules, accepted risks, legal evidence, ledgers or approval records.
- Credentials and browser profiles: never open them. Report the path and let the user decide.

## 4. Plan, then ask once

Write the paths to delete to a list in your session's scratch dir, outside the folders being deleted. The
first line is the time from step 2, then one path per line, relative to `.agentstore/`, no wildcards. Leave
out what is unknown:

```
# since 2026-01-31T09:00:00Z
lighthouse
design/rating/round-1
```

Prefer whole folders. For a mixed folder, generate the file list with `find <folder> ! -type d` (it
includes symlinks) and take the keepers out. Then,
from the project root (`<skill>` is this skill's directory), check it. This deletes nothing and gives the
real file count and size:

```sh
node <skill>/scripts/delete.mjs <list>
```

Show the user a short plan, largest first: each group with its size, class, the proof (the command that
recreates it, or where its conclusion lives), and whether git can restore it. List separately what stays
because it is live, what you will save first, and the unknowns as questions. Give size before and after.

Ask for approval of the deletions, then stop until it comes. The request to run this skill is not that
approval. With `--plan`, end here.

## 5. Save what lasts

Before deleting a folder, copy its lasting facts to where a future agent will look: code comments, docs,
`TODO.md` for open work, or one durable note in a topic folder. Most finished jobs leave nothing to ten lines.
Copy, don't move: the script skips a folder that changed. Take decisions, numbers, dates and the user's exact
words over unchanged, and compare against the source. Commit these notes, and any untracked keepers, before
the first deletion, staging explicit paths only.

## 6. Delete

Take out of the list whatever the user did not approve; add nothing. Keep the first line as it is. Then:

```sh
node <skill>/scripts/delete.mjs <list> --apply
```

Each path is checked again right before it goes. The script skips a path that leaves the store, changed since
the survey, is or lies in a git repository, or has uncommitted changes to tracked files. Look into each skip
and ask again if it matters; never work around one or move the time forward. Never use `git clean`: it also
takes files nobody approved.

## 7. Tidy what is left

- Remove exact duplicates. Merge two notes only when they say the same thing; otherwise keep both.
- Where notes contradict, check the code, keep the true one, delete the other. Delete notes the code disproves.
- Shorten a note only when it is visibly bloated, one note at a time, keeping reason, date and conditions.
- Rename a job-named durable folder to its topic only if nothing refers to it, or fix every reference too.
- Make sure `.agentstore/tmp/` and tool-written state are gitignored, by exact path. If a script keeps
  filling the store, point its output at `tmp/` or make it overwrite: otherwise the bloat returns.
- Write `.agentstore/INDEX.md`, under 100 lines, one line per durable folder or note:

```md
# Agent store index
Temporary work: tmp/<job>/ (gitignored, deleted when the job ends). Everything else is listed here.

- `memory/lessons.md` - corrections from the user; read before starting work
- `seo/` - state of the /seo skill; do not edit by hand
```

## 8. Verify and report

Run the tests and checks that read the store, search for references to deleted paths, and check that every
index line resolves and every durable folder has one. Commit your own paths only. Remove your list and claim.

Report size and file count before and after, what was saved and where, what was skipped and why, and the open
questions. Disk space can lag behind: filesystem snapshots may hold it for a day. Leave no report in the
store. On a store that is already clean, the right result is no change.
