---
title: Value-stream map canvas
purpose: Map how one type of work flows from request to done, with working and waiting time, to find the biggest delays.
whenToUse: During discovery, or when a type of work takes much longer than people expect.
category: flow
audience: [coach, team, lead]
streamTypes: [run, change, mixed]
---
# Value-stream map: [Work type, e.g. "New firewall rule"]

**Team or stream:** [name] · **Mapped on:** [date] · **People in the room:** [roles]

**Starts when:** [e.g. Requester submits the form] · **Ends when:** [e.g. Requester confirms the rule works]

## Steps

Use real recent examples, not the documented process. Waiting time is the time before the step starts.

| # | Step | Who | Waiting before it | Working time | Rework? |
| --- | --- | --- | --- | --- | --- |
| 1 | [e.g. Triage request] | [Service desk] | [e.g. 1 day] | [e.g. 10 min] | |
| 2 | [e.g. Clarify details with requester] | [Engineer] | [e.g. 2 days] | [e.g. 20 min] | [e.g. 40% of requests] |
| 3 | [e.g. Security review] | [Cyber] | [e.g. 3 days] | [e.g. 30 min] | |
| 4 | [e.g. Change approval] | [Change manager] | [e.g. 4 days] | [e.g. 10 min] | |
| 5 | [e.g. Implement in window] | [Engineer] | [e.g. 2 days] | [e.g. 15 min] | |
| 6 | [e.g. Requester confirms] | [Requester] | [e.g. 1 day] | [e.g. 5 min] | |

## Totals

| | Time |
| --- | --- |
| Total working time | [sum] |
| Total elapsed time (lead time) | [sum of waiting + working] |
| Flow efficiency | [working ÷ elapsed × 100]% |

> In the example above: about 1.5 hours of work inside 13 days elapsed, under 2% flow efficiency. Low numbers like this are normal for request work. The point is to see where the waiting is.

## Biggest delays

1. [e.g. Change approval: 4 days for a low-risk, repeatable change]
2. [e.g. Clarifying details: forms do not ask for what we need]

## What we will try

| Experiment | Owner | How we will know it helped | Review date |
| --- | --- | --- | --- |
| [e.g. Add required fields to the request form] | | [e.g. Clarification rework below 10%] | |
| [e.g. Propose this rule type as a standard change] | | [e.g. Approval wait under 1 day] | |
