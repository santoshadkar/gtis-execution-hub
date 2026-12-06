---
title: Kanban
summary: Manage the flow of work you cannot plan in two-week chunks. The default starting point for run streams.
order: 1
audience: [coach, lead, team]
---
## What it is

Kanban is a way to manage work by making it visible, limiting how much is in progress, and improving the flow from request to done. It does not prescribe roles or sprints. You start from how the team works today and improve it step by step.

## When it fits in GTIS

- **Run streams** with incidents, requests, patching and maintenance: Network, Data Centre, Storage, Service Management.
- Any team where work arrives unpredictably and much of it cannot wait.
- Teams wary of "agile" after a bad experience with sprints. Kanban asks for less upfront change.

## The core practices

1. **Visualise the work.** One board with every type of work on it, including interruptions. Columns show the real stages, including waiting states such as "waiting for change window" or "waiting on vendor".
2. **Limit work in progress (WIP).** Set a maximum number of items per column or per person. When the limit is reached, finish or unblock something before starting more.
3. **Manage flow.** Watch how long items take and where they wait. Act on items that are ageing.
4. **Make policies explicit.** Write down what "done" means, how urgent items are handled, and how work is chosen.
5. **Use feedback loops.** Short daily stand-up at the board, regular replenishment, a flow review and retrospectives.
6. **Improve together.** Make small changes, measure, keep what works.

## Classes of service

Classes of service let a team treat different work differently, by agreement rather than by whoever shouts loudest. A common starting set for infrastructure:

| Class | Example | Policy |
| --- | --- | --- |
| Expedite | Priority 1 incident | Drop other work; one at a time; does not count against WIP limit |
| Fixed date | Change scheduled for a maintenance window | Pulled in time to be ready for the window |
| Standard | Firewall request, server build | First in, first out within the WIP limit |
| Improvement | Automation, runbook, root-cause fix | Agreed share of capacity, protected |

If more than a small share of work is expedited, the policy is not working. Review it.

## Getting started

1. Run the [Kanban board design workshop](/coach/facilitation-toolkit#kanban-board-design).
2. Put all current work on the board for a week without changing anything else.
3. Run the [WIP-limit workshop](/coach/facilitation-toolkit#wip-limit-workshop) once the board reflects reality.
4. Start recording start and finish dates so you can measure cycle time.
5. Add a weekly replenishment and a fortnightly flow review. See the [cadence calendars](/ways-of-working/cadences).

## Metrics that matter

Cycle time, throughput, WIP and work-item age. Flow efficiency once you know where waiting happens. See [Metrics](/metrics).

## Common pitfalls

- A board that shows only project work while the real day goes on tickets in another tool.
- WIP limits set and then quietly ignored. When a limit is hit, talk about it.
- No improvement capacity, so the board just becomes a prettier queue.
- Treating Kanban as "no planning". Replenishment and forecasting still happen; they are just continuous.
