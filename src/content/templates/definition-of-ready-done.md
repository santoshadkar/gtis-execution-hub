---
title: Definition of Ready and Done (infrastructure)
purpose: Agree what a request needs before work starts, and what must be true before the team calls it done.
whenToUse: When a team sets up its board, and whenever work keeps getting stuck halfway or causing problems after it is "done".
category: stream-setup
audience: [team, lead, coach]
streamTypes: [run, change, mixed]
---
# Definition of Ready and Done: [Team name]

_Agreed on [date]. Next review: [date]._

Cross out what does not apply and add what is missing. Keep each list to one screen. The "Definition of Done for infrastructure work" page in the GTIS Execution Hub explains the thinking behind it.

## Definition of Ready

A piece of work can start when:

- [ ] There is a named requester we can ask questions.
- [ ] The outcome is clear: what will be different when it is done.
- [ ] It is small enough to finish in [e.g. under two weeks]. If not, split it.
- [ ] Approvals it needs are known (change type, security review, budget).
- [ ] Access, credentials, data or hardware it needs are available or requested.
- [ ] Dependencies on other teams or vendors are known and agreed.

## Definition of Done: all work

- [ ] Peer reviewed by a second engineer, or code review completed.
- [ ] Tested in a non-production environment, or the reason it could not be is recorded.
- [ ] Rollback plan written.
- [ ] Change record updated.
- [ ] Monitoring and alerting cover the new or changed component.
- [ ] Configuration records (CMDB or equivalent) updated.
- [ ] Runbook or support notes updated.
- [ ] Requester has confirmed it works for them.

## Extra items by work type

**Server build**

- [ ] Patched to current baseline.
- [ ] Backup configured and first backup successful.
- [ ] Asset record created.

**Decommission**

- [ ] Owner confirmed in writing that it is no longer needed.
- [ ] Data retained or deleted according to policy.
- [ ] Asset, licence and monitoring records removed.

**Firewall or access change**

- [ ] Business owner and review date recorded.
- [ ] Least privilege checked.

**Platform feature**

- [ ] User documentation published.
- [ ] At least one real user has tried it.

**Incident fix**

- [ ] Root cause recorded.
- [ ] Problem record opened if the cause is not removed.
