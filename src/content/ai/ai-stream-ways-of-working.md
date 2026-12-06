---
title: How the AI and automation stream works
summary: Discovery, short experiments, a regular evaluation cadence and clear stop-or-scale decisions for a team building AI and automation for infrastructure.
order: 1
audience: [coach, lead, team]
---
## Why this stream needs its own rhythm

Most infrastructure work has a known answer: the question is how to deliver it safely. AI and intelligent automation work often does not. Nobody knows in advance whether a model will classify tickets accurately enough, or whether engineers will trust an automated remediation. The team's job is to find out quickly and cheaply, then build properly only what proves its worth.

That calls for [Scrum](/ways-of-working/scrum) with short sprints and an explicit discovery track, as the [AI and Intelligent Automation stream page](/streams/ai-automation) suggests.

## Two tracks

| Discovery track | Delivery track |
| --- | --- |
| Find problems worth solving with operations teams | Build, harden and run what discovery proved |
| Small experiments with a hypothesis and a stop date | Production-quality automation with monitoring and support |
| Output: evidence and a stop-or-scale decision | Output: a working service people use |
| Owned with the partner operations team | Owned by the stream, supported like any other service |

Keep both on the same board so capacity trade-offs are visible.

## Start from an operations problem, not a technology

Good starting questions come from the people doing the work:

- Which tickets do we triage by hand all day?
- Which alerts do we always handle the same way?
- What do new engineers spend weeks learning that is written down somewhere?
- Where do we lose time searching for information during incidents?

Pick problems where a wrong answer is cheap to catch, especially at first.

## Every experiment has four things

1. **A hypothesis:** "If we suggest a category for incoming tickets, service desk agents will accept the suggestion at least most of the time and triage faster."
2. **A success measure** agreed before starting, with a baseline from today's data.
3. **A stop date**, usually two to six weeks away.
4. **A partner team** whose people will use the result and judge it.

Write these on the backlog item. If one is missing, the experiment is not ready.

## Evaluation cadence

| When | What |
| --- | --- |
| Every sprint | Review experiment results with the partner team, using real examples, not only scores |
| At each experiment's stop date | Stop, change and continue, or scale into the delivery track. Write the decision down. |
| Monthly | Review live automations: usage, accuracy, incidents caused, feedback |
| Quarterly | Review the portfolio of experiments and automations against OKRs; retire what is not used |

Stopping an experiment that did not work is a good outcome. It saved the cost of building the wrong thing. Celebrate it.

## Measures that matter

- **Adoption:** are the intended users actually using it?
- **Quality:** how often is the output right, judged by the users, on real cases?
- **Effect:** has the operations measure moved, for example triage time, lead time or time to restore?
- **Safety:** incidents, wrong actions or data issues caused by the automation.

See [Metrics](/metrics) for the flow and delivery measures the stream shares with others.

## Common pitfalls

- Proofs of concept that never end and never reach users.
- Demos to leadership instead of reviews with the people who will use the tool.
- Building a general platform before one use case has proved its value.
- Leaving risk and privacy reviews to the end. See [responsible-AI checkpoints](/ai/responsible-ai-checkpoints).
