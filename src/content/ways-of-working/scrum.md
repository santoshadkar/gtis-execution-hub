---
title: Scrum
summary: Short, goal-driven iterations for teams building or changing things. Fits change-heavy streams.
order: 2
audience: [coach, lead, team]
---
## What it is

Scrum organises work into fixed-length sprints, usually two weeks. Each sprint has a goal, ends with something usable, and is reviewed with the people who will use it. It has three roles (product owner, Scrum Master, developers) and five events (sprint, planning, daily scrum, review, retrospective).

## When it fits in GTIS

- **Change streams** where most work can be planned a couple of weeks ahead: Platform Engineering, AI and Intelligent Automation, large migration teams.
- When stakeholders need regular, visible progress and a chance to steer.
- Not as a first choice for run streams. If more than about a third of the team's time is unplanned, consider [Scrumban](/ways-of-working/scrumban) or [Kanban](/ways-of-working/kanban).

## Roles in an infrastructure setting

- **Product owner:** orders the backlog by value to users, who are often other internal teams. Needs time and authority, not just a title. A stream lead can do it for a small team but often lacks the time.
- **Scrum Master:** helps the team improve how it works and removes impediments. Can be part-time in a small team. Should not be the team's manager.
- **Developers:** everyone doing the work, including engineers, architects and testers. In infrastructure this means engineers, not software developers.

## Events, adapted

| Event | Infrastructure adaptation |
| --- | --- |
| Sprint planning | Plan to about 70 to 80% of capacity; leave room for support and incidents. Agree the sprint goal first. |
| Daily scrum | At the board, about the sprint goal. Not a status report to the lead. |
| Sprint review | With real users of the platform or service. Show it working, not slides. |
| Retrospective | Include how interruptions and on-call affected the sprint. |
| Refinement | Weekly. Bring security and architecture reviewers in early for work that needs them. |

## Slicing infrastructure work

The hardest part of Scrum in infrastructure is ending each sprint with something usable. Slice by outcome, not by layer:

- Not "design the landing zone", then "build networking", then "build security". Instead "one team can deploy a test workload in the new landing zone".
- Not "migrate all file shares". Instead "migrate the finance file share, with users confirming access".
- Not "upgrade monitoring". Instead "alerts for the backup platform come from the new monitoring tool".

## Getting started

1. Confirm a product owner with time to do the job.
2. Build and order a backlog with the people who use the stream's services.
3. Agree a [Definition of Done for infrastructure work](/ways-of-working/definition-of-done-infra).
4. Run two or three sprints, then review what to keep and change.

## Common pitfalls

- Sprints full of tasks that only complete together at the end.
- Reviews without users present.
- Velocity used as a target or compared between teams.
- Ignoring support load, so every sprint fails and the team stops trusting its plans.
