---
title: Reading a stream
summary: A diagnostic for infrastructure streams. Six factors that decide which ways of working will fit and where coaching should focus.
order: 4
audience: [coach, lead]
---
## How to use this diagnostic

Run through the six factors after your first two weeks with a stream. For each one, decide whether it is low, medium or high, and note the evidence. The answers point to a way of working and to the biggest coaching risks.

The same questions appear in the [plan builder](/coach/plan-builder), which turns your answers into a 90-day plan.

## 1. Run versus change work

**Question:** What share of the team's time goes on keeping things running (incidents, requests, patching) versus building or changing things?

**How to find out:** Ask the team to estimate, then check against a sample of two weeks of tickets and tasks.

| Reading | What it means |
| --- | --- |
| Mostly run (over 70%) | [Kanban](/ways-of-working/kanban) and flow. Sprints will break. See the [run service model](/streams/network?tab=agile-approach). |
| Roughly even | [Scrumban](/ways-of-working/scrumban) with two lanes and an agreed capacity split. |
| Mostly change (over 70%) | [Scrum](/ways-of-working/scrum) or [Scrumban](/ways-of-working/scrumban) with a real product owner. |

## 2. Interrupt rate

**Question:** How often is planned work stopped for something urgent?

**How to find out:** Ask people to tally interruptions for one week. Look at how many tickets were expedited.

**High interrupt rate means:** start by making interrupts visible and categorising them. Consider an interrupt-shield rota. Do not promise sprint commitments yet.

## 3. Change-window constraints

**Question:** How much work can only be done in fixed maintenance windows or after a change board?

**How to find out:** Look at the change calendar and how long changes wait for a window or approval.

**High constraint means:** plan replenishment around the change calendar. Measure waiting time for approval and windows; that data is your case for standard pre-approved changes.

## 4. Vendor dependencies

**Question:** How much of the work depends on vendors or outsourced providers?

**How to find out:** Look at tickets waiting on third parties and how long they wait.

**High dependency means:** map vendor touchpoints and waits. Bring vendor contacts into planning and reviews where contracts allow. Track vendor wait time separately so the team is not blamed for it.

## 5. Regulatory and audit controls

**Question:** Which controls are mandatory (regulation, audit, contract) and which are habit?

**How to find out:** Ask the lead and risk or compliance contacts. Ask "what would happen if we stopped this?" for each control.

**Heavy controls mean:** build controls into the Definition of Done and the board rather than treating them as a separate step at the end. Never advise skipping a mandatory control; work to make it faster and earlier.

## 6. On-call load

**Question:** How heavy is on-call, and how does it affect the rest of the week?

**How to find out:** Ask on-call staff how many times they were paged last rota and what they could still get done.

**High load means:** treat on-call as a capacity cost in planning. Track toil. Use SRE practices: alert tuning, error budgets, blameless reviews. Watch for burnout.

## Putting it together

Write a one-paragraph summary for the stream, for example:

> Network is mostly run work (about 80%) with high interrupts and tight change windows. Vendor dependency is medium (carriers). On-call is heavy for two people who hold most of the knowledge. Start with Kanban, classes of service and a change-window-aligned replenishment. First coaching focus: make interrupts visible and spread knowledge. Biggest risk: experts overloaded and unable to take part.

Share the summary with the stream lead and check it before acting on it.
