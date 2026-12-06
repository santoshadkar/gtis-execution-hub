---
title: Change enablement in an agile setting
summary: Keep change control meaningful while letting low-risk changes flow. How agile teams and the change process work together.
order: 11
audience: [lead, team, coach, leadership]
---
## The tension

Change control exists for good reasons: preventing outages, coordinating work, meeting audit requirements. Agile teams want small, frequent changes. When every change goes through the same weekly board, small changes queue for days and teams batch them into bigger, riskier ones. That increases risk, the opposite of what the control intends.

## Risk-based change enablement

Most mature ITSM practices already support treating changes differently by risk. The aim is to move as many changes as possible into the lighter routes, with evidence.

| Route | For | How it is approved |
| --- | --- | --- |
| Standard (pre-approved) | Low-risk, repeatable, well-understood changes | Approved once as a type; then done without individual approval, logged automatically |
| Normal, low risk | Changes with limited impact and good controls | Peer review and automated checks; change manager notified |
| Normal, high risk | Significant impact or uncertainty | Change advisory board review |
| Emergency | Restoring service | Expedited approval, reviewed afterwards |

## How agile teams earn lighter routes

Change managers approve standard changes when they can see the risk is controlled. Teams can show that by:

- A strong [Definition of Done](/ways-of-working/definition-of-done-infra): peer review, testing, rollback, monitoring.
- Automation, so the change is done the same way each time. See [DevOps flow](/ways-of-working/devops-flow).
- A track record: change failure rate for that change type, from real data.
- Small changes with limited blast radius.

## A practical path

1. **Measure:** add a "waiting for approval" column to the board and track how long changes wait, by type.
2. **Pick a candidate:** a frequent, low-risk change type with a good success record.
3. **Build the case** with the data: volume, failure rate, controls in place.
4. **Propose it as a standard change** with the change manager, not around them.
5. **Review** after a few months and extend to the next change type.

## Working with the change advisory board

- Invite change managers to sprint reviews or flow reviews so they see the controls in action.
- Bring data, not complaints.
- Agree what the board should still see: the genuinely risky changes. Freeing its time for those is a shared win.
- Respect change freezes and plan around them in [quarterly planning](/ways-of-working/quarterly-planning).

## Common pitfalls

- Teams routing around change control. It destroys trust and usually ends badly.
- Proposing standard changes without evidence.
- Treating the change manager as an obstacle rather than a partner who also wants fewer failed changes.
- Batching changes to "save" approval effort, which increases risk.
