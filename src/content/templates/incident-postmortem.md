---
title: Incident review (blameless postmortem)
purpose: Learn from a significant incident without blaming people, and agree actions that make the next one less likely or easier to fix.
whenToUse: After any major incident, near miss or repeated incident. Hold the review within five working days.
category: reliability
audience: [team, lead]
streamTypes: [run, mixed]
---
# Incident review: [short title, e.g. "Site B offline for 6 hours"]

**Incident ID:** [ ] · **Date:** [ ] · **Review held:** [date] · **Facilitator:** [someone not directly involved]

_This is a blameless review. We assume everyone acted reasonably with the information they had at the time. We look at systems and processes, not individuals._

## Summary

What happened, who was affected, and for how long, in three sentences.

> Example: The primary WAN circuit to Site B failed at 07:40 after carrier maintenance. The site had no standby circuit, so 220 users could not reach central applications until 13:45. The carrier restored the circuit after escalation.

## Impact

| | |
| --- | --- |
| Users or services affected | |
| Duration | |
| Detected by | [e.g. Monitoring / user call / service desk] |
| Time to detect | |
| Time to restore | |

## Timeline

| Time | What happened |
| --- | --- |
| [07:40] | [e.g. Monitoring alert: Site B circuit down] |
| [07:52] | [e.g. On-call engineer acknowledges, opens carrier ticket] |
| | |

## What went well

- [e.g. Alert fired within a minute; on-call responded quickly.]

## What made it harder

- [e.g. Carrier escalation contacts were out of date.]
- [e.g. No standby circuit, though the risk had been raised a year earlier.]

## Contributing factors

Ask "how did this make sense at the time?" and "what in our system allowed this?", not "who did it?".

- [ ]

## Actions

Keep them few and specific. Each goes on the team's board.

| Action | Type (prevent / detect / respond) | Owner | Due | Board link |
| --- | --- | --- | --- | --- |
| [e.g. Update carrier escalation contacts and review quarterly] | Respond | | | |
| [e.g. Business case for standby circuit at Site B] | Prevent | | | |

## Follow-up

We will check the actions are complete on [date].
