---
name: "write-issue"
description: "Write a GitHub issue (and later the PR that closes it) in Will's style from an idea he approved. Use when asked to write, file, draft, scope or split an issue, feature or milestone, or open a PR for that work, in any repo."
---

# Writing an issue

General version of the write-issue skill in wr-max52/dune-game (.claude/skills/write-issue/SKILL.md). In that repo, use the repo's own copy, which carries the game's parts table, render rules and labels.

**The rule: everything is a variation of something.** Most asks are a new arrangement of parts the repo already has. Find those parts, ask what really matters, and write an issue a builder can finish in one sitting. Prefer repeatable, low-stakes tasks over one piece of new logic with no wiring behind it. When something really has to be new, shape it so the next issue can turn it into something else.

The flow is fixed: idea, Will approves, issue, then a PR that closes the issue. Never open a PR without an issue.

## The steps

1. **Say back what Will wants** in one plain sentence, in the user's terms (what they see and do, not how it's coded).
2. **Read the repo's rules first:** AGENTS.md, CLAUDE.md, README, any DECISIONS or architecture doc. Note what must not change.
3. **Look at what is being built already** (next section). Every time.
4. **Find the parts** the ask can be built from. Open each file and check it still does what you think. Note what happens today ("Right now there is none").
5. **Sort every piece of the request:**
   - **data only:** a config, a profile, a manifest line.
   - **small code on an existing part:** a new mode, action or variant.
   - **a new part:** only when nothing existing can do it. Build it in the pattern of its neighbours and name the second thing it could become.
   - **architecture:** it needs something the repo says can't change. Leave it out, say why in one line, offer the nearest thing the parts can do.
6. **Ask follow-up questions** (see Questions) in the chat, before drafting, even when the request looks complete.
7. **Draft the issue** in the format below and show it to Will.
8. **Create it** only once Will okays it, with labels. If it is big, make it a milestone with a few sub-issues, each valuable on its own.

You only write the issue. Do not start building it.

## Look at what is being built already

Read the open issues and the last few weeks of PRs (open issues: `gh issue list --state open --limit 50`; PRs: `gh pr list --state all --limit 30`; search: `gh issue list --state all --search "<keyword>"`, or the REST/GitHub tools where gh's GraphQL is blocked).

- **Same thing already open:** add to it or split from it (`Part of #N`, `Follows #N`); never open a twin.
- **A neighbour landed recently:** read its PR body. Its parts and its test are the pattern.
- **Something in flight overlaps:** mark the new issue `blocked` on it, or scope around it.

## The three questions every issue answers

Write the answers into "Built from" and "What this leaves behind".

1. **Potential.** What else could this become?
2. **Future builders.** What does it leave behind: a config shape, a reusable piece, a pattern others can copy? If "nothing reusable", it's probably the wrong shape.
3. **Efficiency.** Which existing pieces do the work, and which one line of data or code is the only new thing? Fewer new files is better.

A request without good answers to all three is sized down, split, or turned into a variation of something that has them.

## Questions

Ask until you know the **must-haves** and **could-haves**. Two or three rounds of up to four questions is normal.

- **Must have:** fails without it. Goes in "Done looks like".
- **Could have:** wanted, ships without it. Goes in "Could have", built only if cheap.
- **Nice to have:** leave out unless it's data only or falls out of a part already in use.

Ask about what the user experiences, with options drawn from parts that already exist. Put the recommended option first, marked "(Recommended)", usually the one that reuses a part. When a request needs architecture, ask it as a choice between the nearest buildable options and say in one line why the original can't be done.

## Issue format

Match good issues already in the repo. Plain English, short sentences, the user's view first.

**Every issue comes down to what Will wanted.** The body opens with his words: a quote from the chat, or a one-sentence paraphrase marked as a paraphrase.

```markdown
<Title: Thing: what the user sees, in a few words>

> "<Will's words>"   (Will, or: paraphrased from the chat)

Part of #N. / Follows #N. / Split out of #N.   (when it has one)

# What and why
Two or three sentences: what the user gets and why it matters.
What happens today, if it helps ("Right now there is none").

# Done looks like
* **Bold lead-in:** one behaviour the user can see or do.
* Tunable numbers live in config/data, not code.
* **Test:** a concrete scenario and its outcome.
* **Failing test (bugs only):** the one key test that fails today because of the bug, named or described. The fix is done when it passes.

# Could have
* Wanted, but the issue ships without it.

# Built from
The parts and files it rides on.

# What this leaves behind
One line: what the next issue can reuse.

# Not in this issue
* Deferred nice-to-haves and where they belong.

# Still open
* Only questions Will chose to leave for later.
```

Rules: must-haves in "Done looks like", could-haves in "Could have", nothing else slips in. Every behaviour is something checkable. Link related issues by number.

**Labels:** use the repo's labels. Otherwise one type (`enhancement`, `bug`); one size (`size: S` one focused PR, `size: M` one solid PR, `size: L` two or three PRs, `size: XL` split into a milestone with sub-issues); area labels that fit; `blocked` if it waits on another issue.

# Writing the PR

One issue per PR, one feature per branch (`feature/...`, `fix/...`) off the latest default branch. Open it as a draft; Will merges. Run the repo's test gate and name anything you did not run.

**Bug fixes start with the failing test.** Before building the fix, find or write the one key test that reproduces the bug, and run it to confirm it fails. Then fix until it passes. The test ships in the PR, and "Checked" says it failed before the fix and passes after.

**Every PR comes down to what Will wanted.** The body opens with his words, quoted or paraphrased from the issue and marked so.

**If you have screenshots, add them.** Always an after shot, and ideally a before shot too. The after shot is the finished work, and it is also the next PR's before: if every PR has an after, the before can always be found in an earlier PR.

```markdown
<Title: Thing: what changed, in the user's terms>

> "<Will's words>"   (Will, or: paraphrased from #N)

Closes #N.

## What changed
* **Bold lead-in:** one change the user can see, and the part it rides on.
* Keep to the issue's "Done looks like"; say what from "Could have" came along.

## Screenshots
* **After:** always, whenever you have a screenshot. It shows the finished work.
* **Before:** ideally. If you did not take one, link the earlier PR whose after shot shows it.

## Checked
* The tests that ran, with counts.
* Bug fixes: the key failing test by name, failing before the fix and passing after.
* Not run: the rest, by name.

## Leaves behind
One line: what the next builder can reuse.
```

Rules: a PR does one issue. Anything found on the way goes in a new issue, not the PR. If a behaviour in "Done looks like" isn't in the PR, say so under "What changed". If you have a screenshot, the PR has at least an after shot.