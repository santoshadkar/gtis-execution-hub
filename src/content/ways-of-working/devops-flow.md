---
title: DevOps flow
summary: Shorten the path from a change idea to a safe, running change, using automation, small batches and fast feedback.
order: 4
audience: [coach, lead, team]
---
## What it is

DevOps is a set of practices and a culture that bring building and running closer together. For infrastructure, the core idea is treating infrastructure changes like software: version-controlled, tested automatically, deployed through a pipeline, small and frequent, and easy to roll back.

## When it fits in GTIS

- Any stream that changes infrastructure through code or configuration: Platform Engineering, Cloud and Hosting, Network automation, Observability.
- Streams where manual changes cause outages or long lead times.
- It complements Kanban, Scrum or Scrumban rather than replacing them.

## Practices for infrastructure

| Practice | What it looks like in infrastructure |
| --- | --- |
| Infrastructure as code | Servers, networks, firewall rules and cloud resources defined in version-controlled files |
| Version control for everything | Configuration, scripts, runbooks and pipeline definitions all in a repository |
| Automated testing | Linting, policy checks, plan or dry-run review, test deployments to a non-production environment |
| Continuous delivery | A pipeline that can deploy a change safely at any time, with approvals where required |
| Small batches | Many small changes instead of one big change per maintenance window |
| Fast rollback | Every change has a tested way back |
| Shared responsibility | People who build a platform also feel its operational pain |

## The four key measures

Widely used research on software delivery tracks four measures. They apply well to infrastructure delivered as code:

- **Deployment frequency:** how often changes reach production.
- **Lead time for changes:** from commit to running in production.
- **Change failure rate:** share of changes that cause an incident or rollback.
- **Time to restore:** how long it takes to recover from a failure.

See [Metrics](/metrics) for how to collect them. Use GTIS's own baseline, not published industry figures, as the comparison.

## Getting started

1. Pick one frequent, repetitive change (for example a standard firewall rule or VM build) and automate it end to end.
2. Put the definition in version control with peer review.
3. Add automated checks before deployment.
4. Measure the four key measures for that change type before and after.
5. Use the evidence to argue for treating it as a [standard change](/ways-of-working/change-enablement).

## Common pitfalls

- Buying a DevOps tool and expecting the culture to follow.
- Automating a broken process instead of fixing it first.
- Keeping manual changes alongside automated ones, so the code no longer reflects reality.
- Measuring deployment frequency without change failure rate.
