---
title: Definition of Done for infrastructure work
summary: What "done" means for infrastructure changes, so controls are built in rather than bolted on.
order: 10
audience: [team, lead, coach]
---
## What it is

A Definition of Done (DoD) is a shared checklist that every piece of work must meet before the team calls it done. In infrastructure it is also the best place to build in the controls that change management, security and audit expect, so they happen as part of the work rather than as a separate gate at the end.

## Why it matters in infrastructure

"Done" often means "I made the change". Then the documentation is missing, monitoring was not updated, the CMDB is out of date, and the next incident takes longer because of it. A clear DoD prevents that, and gives change managers evidence that controls are met.

## Example DoD for an infrastructure change

Adapt this with the team. Not every item fits every stream.

- [ ] Change is peer reviewed (code review or second engineer).
- [ ] Tested in a non-production environment, or the reason it could not be is recorded.
- [ ] Rollback plan written and, where practical, tested.
- [ ] Change record updated with what was done and when.
- [ ] Monitoring and alerting cover the new or changed component.
- [ ] Configuration management records (CMDB or equivalent) updated.
- [ ] Runbook or support documentation updated.
- [ ] Security requirements met (for example hardening standard, access reviewed).
- [ ] Service owner or requester has confirmed it works for them.
- [ ] Infrastructure as code repository reflects the live state.

## Different work types

Some teams keep a short general DoD plus extra items per work type:

| Work type | Extra items |
| --- | --- |
| Server build | Patched to current baseline; backup configured and first backup successful; asset record created |
| Decommission | Owner confirmed no longer needed; data retained or deleted per policy; asset and licence records closed |
| Firewall rule | Rule documented with business owner and review date; least-privilege checked |
| Platform feature | User documentation published; at least one real user has tried it |
| Incident fix | Root cause recorded; follow-up problem record if the cause is not removed |

## Definition of Ready

The flip side: what a request needs before the team starts. For example a named requester, a clear outcome, approvals known in advance, and access or data available. A good Definition of Ready stops work waiting half-done for missing information.

## Getting started

The [Definition of Ready and Done template](/templates/definition-of-ready-done) has a starting list to adapt.

1. With the team, list what usually goes wrong after a change is "done".
2. Turn those into DoD items. Keep it to one screen.
3. Show it to the change manager and a security contact; add what they need.
4. Put it on the board where the team can see it.
5. Review it every quarter.

## Common pitfalls

- A DoD so long nobody uses it.
- Items the team cannot actually do, which get skipped quietly.
- A DoD that lives in a wiki nobody opens.
