---
title: Reading the stream map
---
An arrow from A to B means **A depends on B**: A needs something from B (a platform, an approval, a service, a purchase) to get its work done.

Use it to spot:

- **Streams many others depend on.** Their queues and waiting times slow everyone down. Coach them early.
- **Mutual dependencies**, where two streams wait on each other. These need a shared planning conversation.
- **Streams with many outgoing arrows.** They are exposed to delays elsewhere and need dependency mapping in their planning.

The dependencies shown are placeholders built from `dependenciesOn` in `streams.json`. Confirm them with stream leads before relying on them.
