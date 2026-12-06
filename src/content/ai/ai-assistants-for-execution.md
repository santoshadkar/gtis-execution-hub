---
title: Using AI assistants in day-to-day work
summary: Practical ways AI assistants can help any GTIS stream with backlog refinement, runbooks, incident summaries and finding information, within the guardrails.
order: 4
audience: [team, lead, coach]
---
## Before you start

Read the [guardrails](/ai/guardrails) first. In short: use only approved tools, never paste confidential or customer data into tools that are not approved for it, follow the organisation's AI policy, and have a person review everything before it is used.

AI assistants are good at drafting, summarising and restructuring text. They can be confidently wrong, especially about specific technical details, configurations and anything they cannot see. Treat the output as a first draft from a quick but unreliable colleague.

## Backlog refinement

**Helps with:** turning a vague request into a clear backlog item, suggesting how to slice a large piece of work, drafting acceptance checks.

**Example prompt (no confidential details):**

> Here is a request from an application team: "We need better connectivity to the cloud for the new app." Rewrite it as a backlog item with a clear outcome, three acceptance checks and a list of questions we should ask the requester. Use plain language.

**Review for:** made-up requirements, missing approvals, slices that are not usable on their own. Check with the requester, not with the assistant.

## Runbook drafting

**Helps with:** turning rough notes or a recorded walkthrough into a structured runbook, spotting missing steps, writing rollback sections.

**Example prompt:**

> Turn these notes into a runbook with sections: purpose, when to use, prerequisites, steps, how to verify, how to roll back, who to escalate to. Mark anything that looks like a missing step with [CHECK]. Notes: [paste notes with hostnames, credentials and internal addresses removed]

**Review for:** commands or settings the assistant invented. An engineer who knows the system must test every runbook before it is published.

## Incident summaries

**Helps with:** drafting a timeline and summary from chat logs or ticket updates for the post-incident review, or a plain-language update for stakeholders.

**Example prompt:**

> From this timeline of events, draft a short summary for non-technical stakeholders: what happened, who was affected, how long, and what we are doing next. Do not speculate about causes. [paste timeline, only if the tool is approved for this data]

**Review for:** wrong times, invented causes, blame language. The [incident review template](/templates/incident-postmortem) keeps it blameless.

## Finding information

**Helps with:** searching across long documents, standards or past tickets, and explaining unfamiliar terms. Some organisations provide an approved internal search assistant connected to their own knowledge base.

**Review for:** answers without sources. Prefer tools that show where an answer came from, and check the source.

## Other useful jobs

- Drafting retrospective summaries from the board (without names).
- Turning meeting notes into action lists.
- Explaining a configuration file or script you have been handed, as a starting point for your own reading.
- Drafting a [leadership update](/templates/leadership-update) from your own bullet points.

## Things not to use it for

- Making changes to production systems based on its output without review.
- Anything involving credentials, customer data or personal data unless the tool is explicitly approved for it.
- Decisions about people, such as performance or hiring.
- Replacing the conversation with your team or your stakeholders.
