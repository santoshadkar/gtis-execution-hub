---
title: Backlog item for infrastructure work
purpose: Describe one piece of infrastructure work clearly enough that the team can start it without chasing details.
whenToUse: When adding work to the backlog or board, especially anything bigger than a routine request.
category: backlog
audience: [team, lead]
streamTypes: [run, change, mixed]
---
# [Short title, starting with a verb: e.g. "Add standby circuit for Site B"]

**Requested by:** [name or team] · **Type:** [change / request / improvement / problem fix] · **Class of service:** [standard / fixed date / expedite / improvement]

## Why

What problem does this solve, and for whom? What happens if we do not do it?

> Example: Site B has a single WAN circuit. The last carrier outage cut the site off for six hours. A standby circuit lets the site keep working during carrier faults.

## What done looks like

How will the requester know it worked? Write it from their point of view.

> Example: If the primary circuit fails, Site B traffic moves to the standby circuit within two minutes, and users notice at most a brief interruption.

## Acceptance checks

- [ ] [e.g. Failover tested in a planned window with the site contact present]
- [ ] [e.g. Monitoring alerts on failover]
- [ ] [e.g. Circuit and contract details recorded]

## Constraints and approvals

- **Change type:** [standard / normal / needs CAB]
- **Change window needed:** [yes / no; when]
- **Security review needed:** [yes / no]
- **Fixed date or deadline:** [date and reason, or "none"]

## Dependencies

- [e.g. Carrier lead time for new circuit: about 6 to 8 weeks]
- [e.g. Facilities access to the comms room]

## Notes

Links, diagrams, earlier tickets.

---

_Ready to start? Check the team's Definition of Ready._
