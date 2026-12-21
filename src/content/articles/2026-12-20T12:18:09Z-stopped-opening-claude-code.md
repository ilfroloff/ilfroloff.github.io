---
title: How I Stopped Using Claude Code Without Stopping Using Claude Code
brief: >
  I've stopped opening Claude Code's own interface for daily work, yet Claude
  Code still runs everything underneath. Here's how snapback turns a dozen
  scattered sessions across five repos into one keyboard-driven board — and why
  forking sessions for PR review has become the way I work.
slug: stopped-opening-claude-code
publishedAt: 2026-12-20T12:18:09Z
tags:
  - ai
  - software
  - claude-code
  - snapback
lang: en
---

I haven't opened Claude Code's own interface for my daily work in a while now. I
also use Claude Code every day, for most of the day. Both of those statements
are true, and the second one isn't a figure of speech.

These days I start from [snapback](https://github.com/ilfroloff/snapback)
instead — a tool I built for myself after hitting Claude Code's limitations in
my own daily work, and then opened up to share with everyone facing the same
limitations. It's a terminal board that sits in front of Claude Code and drives
real Claude Code sessions: it launches them, resumes them, attaches to them,
replies to them, forks them, moves them around, and stops them. Claude Code is
still the thing doing the work under the hood. I run Claude Code on my own
Claude subscription rather than API usage — the idea that `claude -p`, and
similar derivatives or tools built around Claude Code like the Claude SDK,
consumes API limits is a misconception. What I stopped using is its own
single-session UI as my front door.

The distinction matters, because "I stopped using Claude Code" would be
misleading. I didn't stop using Claude, and I didn't stop using Claude Code — I
stopped managing sessions through its built-in interface. The one remaining
place I still open it directly is MCP login. That can be done from the CLI with
`claude mcp`, but I'm too lazy to switch, so I keep that one little direct
visit. Everything else happens from the board.

## What broke when one session wasn't enough

Claude Code's own interface is built around one session at a time. That's a
perfectly reasonable design if you live in one project and one conversation. I
don't.

I currently run 5 active independent repositories, and each one has its own
batch of live work — typically 2–3 active sessions per repo. My record was
around 10 active sessions in a single repository at once. That's roughly a dozen
live sessions spread across separate folders and terminals. On top of that,
background hand-offs sometimes leave duplicate session copies behind, and there
are 1,000+ historical Claude sessions I still need to dig through when I want to
remember why a decision was made.

Doing that from the native interface meant hopping between terminals, picking
the right session out of a list, and reorienting myself every time. Context
switching is expensive when it's just a tab change, and hunting through
`~/.claude` for a half-remembered conversation is worse. The tool was built
around a single conversation, but my actual working set was a dozen
conversations across five repos.

## The board is the entry point now

I keep a snapback board open per repository in each IDE terminal. In practice
that means JetBrains WebStorm and RustRover, with the board sitting where I
already work instead of in a separate window I have to remember to check.

Navigation is keyboard-first. Plain arrow keys move across active, working, and
waiting sessions, and you can see the status of each session and its subagents
without jumping between pickers or terminals. snapback is written in Rust and
the TUI is fast — switching focus feels immediate rather than like waiting for a
screen to repaint.

The keys I use constantly, as of snapback v0.17.0:

- `Ctrl-N` starts a new session. It launches in the background, and if you have
  a defined agent it picks that first.
- `Ctrl-R` opens a quick reply to an existing session so you can continue it
  without leaving the board.
- `Ctrl-L`, inside a reply, fork, or draft box, lets you pick the model and
  effort for that one message. A quick status question doesn't need the same
  setup as a stubborn refactor, and I like being able to match the cost and
  reasoning depth to the task at send time.
- `Ctrl-X f` forks the selected session into a copy.
- `Ctrl-X y` copies the selected session's full ID to the clipboard (and shows
  it on the status line).
- `Ctrl-X x` hides a session. It's reversible and the hidden state persists.
- Board search: just start typing a query and the list filters instantly. `Tab`
  toggles between name-only search and searching names plus transcript content.
- `Ctrl-F` opens the find bar to search inside the transcript you're previewing.
- `Ctrl-X z` folds or expands a stack of look-alike copies. Fork lineages open
  by default in v0.17.

Search turned out to be one of the biggest wins. With 1,000+ Claude sessions
behind me, being able to filter by name or by what was actually said in the
transcript saves a ridiculous amount of time. The other half of keeping the
board readable is subtraction: I hide lots of inactive sessions with `Ctrl-X x`
and fold noisy runs of duplicate copies with `Ctrl-X z`, so the board shows the
work that's actually live.

What that buys me is simple: the sessions are always on screen, working and
waiting states are visible at a glance, and checking on something or answering a
question takes seconds instead of a detour. The board replaces the mental
overhead of session pickers and terminal hopping.

## The rest of the key map

The keys above are the ones I reach for every day; the full key table lives in
the
[snapback guide](https://github.com/ilfroloff/snapback/blob/main/docs/GUIDE.md#keys),
and `sb --help` prints the launch flags and a compact key list. The rest of the
v0.17.0 map, grouped by where it applies:

**Board and navigation**

- `Enter` resumes the selected session and returns to the board on exit; on a
  running session it offers an Attach / Fork / Cancel choice.
- `Ctrl-K` stops or interrupts the selected session's live agent (`claude stop`;
  on a live session with a reported pid it can offer to send SIGTERM after
  confirmation).
- `Ctrl-A` flips scope between current folder and project (repo + worktrees).
  Launched with `-a`, it becomes a three-stop cycle: current folder → project →
  every folder.
- `↑`/`↓` move the selection; inside a subagent transcript on screen they step
  between that session's running subagents. `←`/`→` move the search cursor;
  inside a subagent transcript they step through all of the session's subagents.
- `Alt+←/→`, `Alt+B/F`, `Ctrl+←/→` jump the search cursor by a word.
- `Shift+←/→` change the list/preview layout split (`0:1`, `1:3`, `1:1`, `3:1`,
  `1:0`).
- `PgUp`/`PgDn`, `Ctrl-U`/`Ctrl-D`, `Ctrl-T`/`Ctrl-E`, `Home`/`End` scroll the
  preview: full page, quarter page, top/bottom.
- `Shift+↑`/`Shift+↓` walk the preview through lines marked by the search query
  or find bar.
- `Esc` closes the find bar, clears the search, leaves a subagent transcript, or
  quits — one step at a time.
- `Ctrl-C` quits, or closes the current modal, confirmation, key map, or pending
  chord.
- `Ctrl-X d` hard-deletes the selected session or lineage after confirmation;
  `Ctrl-X h` toggles showing hidden sessions; `Ctrl-X r` forces a re-read of
  every transcript from disk; `Ctrl-X w` moves the selected session (or lineage)
  to another worktree without leaving the board.
- `Ctrl-X ↓` shows the selected session's subagent transcript in the preview;
  press it again to go back.
- `F1`, `Ctrl-X ?`, or `Ctrl+Shift+/` opens the full key-map modal.
- `Backspace` deletes the query character before the cursor; `Alt+Backspace`,
  `Ctrl-W`, or `Alt+H` deletes a whole query word.

**Compose boxes**

- `/` or `@` opens the pick list (skills, commands, files, folders,
  `@agent-<name>`); `↑`/`↓` choose, `Enter`/`Tab` pick, and `Esc` closes only
  the list.
- `Ctrl-O` runs a fork or draft interactively instead of headless/background; in
  the agent picker it starts the highlighted agent interactively.
- `Ctrl-J` or `Alt+Enter` inserts a newline in a reply, fork, or draft box.
- In the model picker, `←`/`→` step the selected model's effort level.
- `Esc` cancels the compose box (or closes only the pick list when it is open).

**Subagents and mouse**

- Clicking a `◆ delegated to @…` line (or `Ctrl-X ↓`) opens that subagent's own
  transcript in the preview; `Esc` returns. Inside it, `↑`/`↓` step running
  subagents and `←`/`→` step through all subagents.
- The mouse wheel scrolls the pane under the pointer; dragging in the preview
  selects and copies transcript text; double-click selects and copies a word.
- Clicking a preview link opens web links in the browser and file links in the
  IDE snapback is running inside; clicking a folded `◆`/`◇` node unfolds it.
- Paste (`Cmd`/`Ctrl-V` or middle-click) inserts text, with newlines kept intact
  in compose boxes.

## Fork-based PR review

The workflow I'd miss most is PR review.

My main session implements a feature and opens pull requests. For each PR
review, I select the main session, hit `Ctrl-X f` to fork it, and do the review
in the fork. The main session keeps its context untouched while the fork handles
the review — if the review turns into a back-and-forth, or I want a separate
thread to work through review changes, the original session that built the
feature is still sitting there exactly as I left it.

The board makes this visible instead of turning it into a pile of
similar-looking sessions. Forks are named `fork: <first line of message>` and
stay nested under the original session, so the board shows the main session and
its forks as one tree. I can see the main flow and every PR-review fork
together, which is exactly how the work is actually structured. This one is
super-useful and genuinely smooth.

## Cross-session discussions with session IDs

Sometimes I want to discuss one particular finding from a long research session
without forking the whole conversation. That's where session IDs come in.

`Ctrl-X y` copies the selected session's full ID to the clipboard and shows it
on the status line. From there the flow is simple: select the source session,
press `Ctrl-X y`, start a new session with `Ctrl-N`, and mention that session's
ID together with the specific finding I want to discuss.

This works well because Claude reads the referenced session's transcript by ID,
so the new conversation pulls in only the relevant context instead of copying
the whole transcript. That keeps token consumption much lower than a fork. A
fork copies the entire conversation; a session-ID reference lets me point at
just the slice I need.

## One tip if you're still on the native interface

Before you change anything else, look at Claude Code's `cleanupPeriodDays`
setting — the
[inactive-session lifetime](https://code.claude.com/docs/en/settings-reference#cleanupperioddays).
It defaults to 30 days; old sessions get deleted after that, and I lost a batch
of old sessions before I learned about it. Losing past decisions is painful —
you don't always need to remember why something was built a certain way until
months later, when the reasoning is the only thing that saves you from
re-litigating it.

Setting `cleanupPeriodDays` to `0` doesn't disable cleanup — validation rejects
it. Set it to a large value such as `3650` instead, which is effectively
indefinite. It's one setting, and it's cheaper than discovering the gap after
the fact.

## Try it

If that workflow sounds like yours, snapback is open source:

- GitHub: [github.com/ilfroloff/snapback](https://github.com/ilfroloff/snapback)
- Landing page: [snapback site](https://www.if-developer.fyi/snapback/)
- Install: `npx snapback-tui install`

I'm also building a VSCode/RSCode extension for snapback for later use in
VSCode/RSCode; it's in progress right now.

If you try snapback, I'd like to hear where the board saves you time and where
it still gets in your way; if you're staying on Claude Code's native interface,
tell me which limitation costs you the most. Leave a comment below or
[open an issue](https://github.com/ilfroloff/snapback/issues) on GitHub — I read
both.
