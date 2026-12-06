---
title: Facilitation toolkit
summary: Eight workshops with agendas, timings, materials and expected outputs, adapted for infrastructure teams.
order: 5
audience: [coach, team]
---
## Before any workshop

- **Agree the purpose with the lead** and write it at the top of the board.
- **Invite the people who do the work,** not only their managers.
- **Protect the time.** Agree who covers incidents so the on-call person can take part, or schedule around the rota.
- **Work remotely or in person,** but not half and half without a shared digital board.
- **End with owners and dates** for every action, or the workshop was a conversation.

Timings below are for 6 to 10 people. Add time for larger groups.

## Value-stream mapping

**Purpose:** See how one type of work flows from request to done, and where it waits.
**Who:** Everyone who touches the work, including approvers and a requester if possible.
**Time:** 2.5 hours.
**Materials:** Large wall or digital whiteboard, sticky notes in three colours, recent real examples of the work.

| Time | Step |
| --- | --- |
| 10 min | Pick one work type (for example "new firewall rule"). Agree start and end points. |
| 40 min | Map every step left to right. One sticky per step, with who does it. |
| 30 min | For each step, add typical working time and typical waiting time before it. Use real examples. |
| 15 min | Add up total working time and total elapsed time. Calculate flow efficiency. |
| 30 min | Mark the biggest waits, handovers and rework loops. |
| 25 min | Choose one or two improvements to try. Assign owners. |

**Outputs:** A current-state map, lead time and flow efficiency for the work type, one or two experiments with owners. Template: [value-stream map canvas](/templates/value-stream-map).
**Tip:** Teams are almost always surprised how much of the elapsed time is waiting. Let them discover it; do not tell them.

## Team working agreement

**Purpose:** Agree how the team works together, in its own words.
**Who:** The whole team.
**Time:** 75 minutes.
**Materials:** Board, sticky notes, the questions below.

| Time | Step |
| --- | --- |
| 10 min | Explain why: agreements make expectations visible and easy to change. |
| 25 min | Silent writing, then grouping, on prompts: how we communicate, how we handle interrupts, how we hand over on-call, how we make decisions, how we give feedback. |
| 25 min | Turn each group into one short, specific agreement. "We reply to chat within an hour during core hours" beats "we communicate well". |
| 10 min | Check everyone can live with each agreement (fist of five or similar). |
| 5 min | Agree when to review it (for example every quarter or after the first month). |

**Outputs:** Five to ten written agreements, visible where the team works. Template: [team working agreement](/templates/team-working-agreement).

## Kanban board design

**Purpose:** Design a board that shows how work really flows in this team.
**Who:** The whole team and the person who prioritises.
**Time:** 2 hours.
**Materials:** Output from value-stream mapping if available, a sample of 20 recent work items.

| Time | Step |
| --- | --- |
| 15 min | Sort the 20 sample items into types (incident, request, change, project task, improvement). |
| 30 min | Agree the columns: the real stages work goes through, including waiting states such as "waiting for change window". |
| 20 min | Agree classes of service and their policies: what makes something an emergency or fixed-date item, and what happens to it. |
| 20 min | Agree how work enters the board (replenishment) and what "done" means. |
| 20 min | Put current work on the new board. |
| 15 min | Agree when the team will review the board design (after two to four weeks). |

**Outputs:** A working board, written class-of-service policies, a replenishment rule. Template: [Kanban board design canvas](/templates/kanban-board-canvas).
**Tip:** Start on a physical or simple digital board. Configure a tool only once the design has settled.

## Retrospective formats

**Purpose:** Regular reflection that leads to action. Rotate formats to keep it fresh.
**Who:** The team.
**Time:** 45 to 75 minutes.

| Format | Best for | How it works |
| --- | --- | --- |
| Start, stop, continue | New teams | Three columns. Pick one item to act on. |
| Timeline | After an eventful period or incident | Draw the period as a line; mark events and how people felt. Look for patterns. |
| Sailboat | Wider view | Wind (what helps), anchors (what slows), rocks (risks ahead), island (goal). |
| Data-led | Teams with flow data | Look at cycle time, WIP and blockers for the period. Ask what explains the outliers. |
| Toil review | Run and SRE teams | List repetitive manual work from the period. Pick one item to automate or remove. |

**Every retrospective:** check last time's actions first, end with one to three actions with owners. Template: [retrospective formats](/templates/retro-formats).

## WIP-limit workshop

**Purpose:** Set first WIP limits and agree what to do when they are hit.
**Who:** The team, with the board.
**Time:** 60 minutes.

| Time | Step |
| --- | --- |
| 10 min | Explain why limiting WIP shortens lead time (a quick coin-flip or card game helps). |
| 10 min | Count current WIP per column and per person. |
| 15 min | Agree a starting limit per column, slightly below today's average. |
| 15 min | Agree the rule when a limit is hit: swarm to finish, help unblock, or raise it at stand-up. Never quietly exceed it. |
| 10 min | Agree to review the limits in two weeks, using cycle-time data. |

**Outputs:** Written WIP limits on the board and a rule for when they are reached. Template: [WIP policy](/templates/wip-policy).

## Dependency mapping

**Purpose:** Make dependencies on other streams and vendors visible before they block work.
**Who:** Stream lead, team representatives, and if possible contacts from the main dependent streams.
**Time:** 90 minutes.

| Time | Step |
| --- | --- |
| 15 min | List the next quarter's main pieces of work. |
| 30 min | For each, note what it needs from other streams or vendors, and by when. |
| 20 min | Draw the dependencies on a map. Mark risky ones (long lead time, unclear owner). |
| 25 min | Agree actions: who talks to whom, what gets raised at quarterly planning. |

**Outputs:** Dependency map, list of risky dependencies with owners. Template: [dependency map](/templates/dependency-map). Compare with the [stream map](/streams/map).

## Team or stream charter

**Purpose:** Agree why the stream exists, who it serves and what success looks like.
**Who:** Stream lead and team; invite one or two customers for the second half.
**Time:** 2 hours.

| Time | Step |
| --- | --- |
| 20 min | Purpose: why does the stream exist? Who would notice if it stopped? |
| 20 min | Customers and services: who uses what we provide? |
| 20 min | Scope: what we do, what we do not do, grey areas. |
| 20 min | Success: how customers and the team will know we are doing well. |
| 20 min | Ways of working: cadence, board, how to request work from us. |
| 20 min | Review with the customers present; adjust. |

**Outputs:** One-page charter. Template: [stream charter](/templates/stream-charter).

## OKR drafting

**Purpose:** Draft quarterly objectives and key results that describe outcomes, not task lists.
**Who:** Stream lead, product owner if there is one, team representatives.
**Time:** 2 hours.

| Time | Step |
| --- | --- |
| 15 min | Review what GTIS and the stream are trying to achieve this year. |
| 25 min | Draft two or three objectives: qualitative, motivating, outcome-focused. |
| 40 min | For each, draft two to four key results that show the objective was met. Check each is a measurable outcome, not an activity. |
| 20 min | Test: would hitting these key results really mean the objective was achieved? |
| 20 min | Agree how and when progress will be checked. |

**Outputs:** Draft OKRs ready for review with leadership and dependent streams. Template: [OKRs for a quarter](/templates/okr).
**Tip:** "Migrate 40 servers" is a task. "Cut hosting cost for legacy workloads by an agreed amount" is a result. Run teams can use OKRs too, for example "Reduce repeat incidents on the backup platform".
