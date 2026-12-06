---
title: Model and prompt lifecycle (MLOps and LLMOps basics)
summary: How to version, test, release, monitor and retire models, prompts and automations, applying the same discipline as any other production change.
order: 3
audience: [team, lead]
---
## The idea

A model or a prompt is part of a production system. It needs the same care as code and infrastructure: version control, testing before release, monitoring in production, and a way back when something goes wrong. MLOps and LLMOps are names for applying [DevOps](/ways-of-working/devops-flow) practices to machine learning models and to systems built on large language models.

## What to version

| Item | Why it needs versioning |
| --- | --- |
| Prompts and system instructions | Small wording changes can change behaviour a lot |
| Model choice and settings | A different model or setting gives different results |
| Evaluation sets | You need to know what each version was tested against |
| Training or reference data (where used) | To reproduce and explain behaviour |
| Integration code and configuration | As for any software change |

Keep them in version control with peer review, the same as infrastructure as code.

## Evaluate before you release

Build an **evaluation set**: real, representative examples with the expected or acceptable answer, agreed with the users. For example, a hundred past tickets with their correct category, or twenty past incidents with a good summary written by an engineer.

- Run every new prompt or model version against the evaluation set before release.
- Compare with the current version, not only with an absolute bar.
- Look at the failures, not only the score. A few serious errors can matter more than a small rise in accuracy.
- Add new difficult cases to the set as you find them in production.

Remove or anonymise personal and confidential details in evaluation sets, in line with policy.

## Release safely

- Release through the normal change process, as a [standard change](/ways-of-working/change-enablement) once the pattern is proven.
- Start with a small group of users or a share of traffic.
- Keep the previous version ready to switch back to.
- Tell users what changed.

## Monitor in production

- **Usage:** is it being used, and by whom?
- **Quality signals:** user corrections, rejected suggestions, thumbs down, escalations.
- **Drift:** the kind of input changes over time (new services, new ticket types) and quality can fall without any change on your side. Re-run the evaluation set regularly.
- **Cost and latency**, where relevant.
- **Errors and incidents** caused by the automation, tracked like any other incident.

## Retire deliberately

Automations and models that are no longer used still carry risk and cost. Review them quarterly. Retire what is unused, tell users, and remove access, data and dependencies.

## A minimal checklist for the first live automation

- [ ] Prompt or model, settings and code in version control.
- [ ] Evaluation set agreed with users and run before release.
- [ ] Release through change management with a rollback plan.
- [ ] Monitoring of usage, quality and errors.
- [ ] Owner named, and support route documented.
- [ ] Review date set.
