---
title: Error-budget policy
purpose: Agree in advance with a service owner what happens when a service uses up its error budget, so the decision is not made under pressure.
whenToUse: When a service level objective (SLO) is agreed for a service, and at each quarterly SLO review.
category: reliability
audience: [team, lead, leadership]
streamTypes: [run, mixed]
---
# Error-budget policy: [Service name]

**Service owner:** [ ] · **Team:** [ ] · **Agreed on:** [date] · **Review:** [quarterly]

## Service level objective

| | |
| --- | --- |
| Service level indicator (what we measure) | [e.g. Share of scheduled backup jobs that complete successfully] |
| Objective | [e.g. 99.5% over a rolling 28 days] |
| Error budget | [e.g. 0.5%, about 70 failed jobs in 28 days at current volume] |
| Where it is measured | [e.g. Backup platform reports, exported weekly] |

## When the budget is healthy (more than [e.g. 25%] left)

- The team makes planned changes at its normal pace.
- Reliability work is planned as usual.

## When the budget is low ([e.g. under 25%] left)

- The team reviews recent failures at the next stand-up.
- Risky changes to this service need the service owner's agreement.

## When the budget is spent

- Planned changes to this service stop, except fixes that improve reliability and urgent security patches.
- The team spends its planned capacity on the top causes of failure until the service is back within objective for [e.g. 7 days].
- The service owner and stream lead are told within [e.g. one working day].

## Exceptions

- [e.g. A critical security patch may go ahead with the service owner's agreement.]
- [e.g. Failures caused by another team's outage are noted but still count; we raise them with that team.]

## If we disagree

- [e.g. The stream lead and service owner decide together; if they cannot agree, it goes to the head of service management.]

## Review

At each review, check: was the objective right? Did the policy help? Do users feel the service is reliable enough?

| Agreed by | Role | Date |
| --- | --- | --- |
| | Service owner | |
| | Stream lead | |
