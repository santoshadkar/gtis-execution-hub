---
title: Responsible-AI and risk checkpoints
summary: Where risk, privacy and security reviews fit in the AI stream's work, so they happen early and in step with delivery rather than blocking it at the end.
order: 2
audience: [lead, team, leadership, coach]
verified: false
---
## Why checkpoints, not a gate at the end

AI and automation can make mistakes at scale, act on data people did not expect to be used, or take actions on infrastructure without a human noticing. Those risks are real. Reviewing them only before release means late surprises and rework. Building small checkpoints into the normal flow of work is safer and faster.

The checkpoints below are a generic pattern. **Who signs off, and against which criteria, must come from GTIS's own AI policy and risk framework.** Link to your internal policy here once it is confirmed. Until then this page is marked unverified.

## Checkpoints through the life of an AI change

| Stage | Checkpoint | Typical questions | Who is involved |
| --- | --- | --- | --- |
| Idea | Use-case screen | What data does it touch? Can it take actions, or only suggest? Who is affected if it is wrong? | Product owner, partner team, risk contact |
| Before an experiment | Data and tool check | Is the tool approved? Is the data allowed to be used this way? Is anything personal, customer or confidential involved? | Data protection, security |
| Experiment review | Evidence check | How often was it wrong, and how bad were the errors? Did users understand its limits? | Partner team, product owner |
| Before production | Release review | Human oversight in place? Monitoring and rollback ready? Logs kept as required? Users told what it does? | Risk, security, service owner, change management |
| In production | Ongoing review | Is quality drifting? Any incidents or complaints? Is it still used? | Stream lead, service owner |
| Retirement | Clean exit | Data deleted or kept as required? Users told? Dependencies removed? | Stream lead, data protection |

## Build them into the Definition of Done

Add the relevant checkpoints to the stream's [Definition of Done](/ways-of-working/definition-of-done-infra). For example:

- [ ] Use-case screen recorded for this item.
- [ ] Only approved tools and permitted data used.
- [ ] A person reviews or approves any action the automation takes on production infrastructure, unless a documented exception applies.
- [ ] Known limitations written down for users.
- [ ] Monitoring for quality and errors in place.

## Levels of autonomy

Decide explicitly how much the automation is allowed to do. Start low and raise the level only with evidence.

1. **Inform:** gives information or a summary; people decide everything.
2. **Suggest:** proposes an action; a person accepts or rejects it.
3. **Act with approval:** prepares the action; a person approves before it runs.
4. **Act and report:** acts on its own within agreed limits and reports what it did.

Most infrastructure use cases should start at level 1 or 2.

## Working with risk and privacy colleagues

- Invite them to refinement for AI items, not only to a final review.
- Show them real examples of outputs, good and bad.
- Agree in advance what evidence they need at each checkpoint.
- Treat their questions as part of the design, not as obstacles.
