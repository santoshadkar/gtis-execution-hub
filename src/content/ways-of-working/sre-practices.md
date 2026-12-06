---
title: SRE practices
summary: Service level objectives, error budgets, toil limits and blameless reviews. How to balance reliability with change.
order: 5
audience: [coach, lead, team]
---
## What it is

Site Reliability Engineering (SRE) treats operations as an engineering problem. Its most useful ideas for GTIS do not need a separate SRE team: agree how reliable each service needs to be, measure it, and use the gap to decide when to prioritise reliability work over new change.

## When it fits in GTIS

- Any stream that runs services others depend on, especially those with heavy on-call: Observability and Resilience, Storage and Backup, Network, Service Management.
- When "more stability" and "more change" are argued about with opinions rather than data.

## Service level indicators and objectives

- **Service level indicator (SLI):** a measure of service health from the user's point of view, for example the share of successful backup jobs, or the share of requests answered within a set time.
- **Service level objective (SLO):** the target for the SLI over a period, for example 99.5% of backup jobs succeed over 28 days.

Set SLOs with the service owner and its users. A target of 100% is almost always wrong: it is unaffordable and leaves no room for change.

## Error budgets

The error budget is the gap between 100% and the SLO. With a 99.5% SLO, 0.5% of jobs may fail in the period.

- **Budget remaining:** the team can make changes at its normal pace.
- **Budget spent:** the team prioritises reliability work until the service is back within its objective.

Write this down as an [error-budget policy](/templates/error-budget-policy) agreed with the service owner, so the decision is made before the pressure arrives, not during an outage.

## Toil

Toil is manual, repetitive operational work that brings no lasting improvement: re-running failed jobs, manual provisioning, clearing disks. Track it. Agree a limit (for example no more than half of the team's time); above that limit, removing toil becomes the top priority.

## Blameless post-incident reviews

After a significant incident, review what happened without assigning blame. Focus on how the system and process allowed it, and what would make the next one easier to prevent or fix. Track the actions on the team's board to completion. Use the [incident review template](/templates/incident-postmortem). See the [after an incident questions](/coach/coaching-conversations#after-an-incident).

## Getting started

1. Pick one important service and agree one SLI and SLO with its owner.
2. Measure it for a month before acting on it.
3. Draft an error-budget policy for that service.
4. Ask the team to estimate their toil and list the top three sources.
5. Review alert volume and remove alerts that never lead to action.

## Common pitfalls

- SLOs set by the team alone, without the service owner, so nobody acts on them.
- Treating SLOs as targets to hit at any cost rather than a tool for decisions.
- An SRE team that becomes the place where everyone else's toil goes.
- Post-incident actions that are written down and never done.
