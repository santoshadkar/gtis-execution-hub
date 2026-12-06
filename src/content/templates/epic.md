---
title: Epic for infrastructure work
purpose: Describe a larger piece of work, such as a migration or platform capability, as an outcome that can be delivered in slices.
whenToUse: When work is too big for one backlog item, typically more than a few weeks, or spans several teams.
category: backlog
audience: [lead, team, coach]
streamTypes: [change, mixed]
---
# Epic: [Outcome-focused title, e.g. "Application teams get cloud accounts through self-service"]

**Owner:** [person who orders this work] · **Target quarter:** [e.g. Q2] · **Status:** [idea / ready / in progress / done]

## The problem today

What is slow, risky, costly or painful today? Use numbers if you have them.

> Example: New cloud accounts are created by hand from a ticket. It takes 8 to 15 working days, and settings differ between accounts, which causes security findings.

## The outcome we want

> Example: An application team can request a cloud account and have a compliant, usable account the same day, without raising a ticket.

## How we will know it worked

| Measure | Today | Target | How we measure it |
| --- | --- | --- | --- |
| [e.g. Time from request to usable account] | [e.g. 8 to 15 days] | [e.g. Same day] | [e.g. Portal timestamps] |
| [e.g. Accounts with security findings at creation] | | | |

## Slices

Each slice should be usable on its own. Order them so you learn early.

1. [e.g. One pilot team can request a sandbox account through the portal]
2. [e.g. Sandbox accounts include baseline guardrails and logging]
3. [e.g. Production accounts available with approval step]
4. [e.g. Old manual process retired]

## Out of scope

- [e.g. Migrating existing accounts to the new baseline]

## Dependencies and risks

| Dependency or risk | Owner | What we are doing about it |
| --- | --- | --- |
| [e.g. Security sign-off on guardrails] | [Cyber stream] | [e.g. Reviewer joins refinement from slice 2] |

## Stakeholders

- [e.g. Pilot application team, Cloud security, FinOps]
