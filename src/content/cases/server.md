---
order: 1
nav: The server
layer: Layer 1 · The server
source: production, at work
title: Out of memory.
accent: Then a loop.
scene: kv
context: When a chatbot writes an answer, it keeps notes on every word so far, so it never has to reread the whole conversation for each new word. These notes, called the KV cache, live in the graphics card’s memory, and many conversations share that memory at once.
wrong: A server running language models in production stalled, and requests began to fail.
why: "Too many conversations filled the memory. To make room, the server threw away some conversations’ notes and later rebuilt them. Rebuilding meant more work, which forced more evictions: a loop that fed itself."
fix: Store the notes in a smaller number format (FP8) so more fit, cap how many conversations run at once, and add alerts that catch the loop starting.
result: Far fewer failures
unit: after the change
bridge: That was a large server. Next, the same memory idea, rebuilt from scratch for a laptop.
---

## What it looked like

Too much traffic.

## What it was

A loop of thrown-away work. When the memory for notes runs out, a server has to preempt some requests: pause them and free their notes. Resuming them means computing those notes again, and that extra computing competes with everything else still running.

## What changed

- **A smaller format for the notes.** FP8 takes less memory per value, so more conversations fit.
- **A ceiling on concurrency.** Fewer requests at once means the memory is not oversubscribed.
- **Visibility.** Monitoring preemptions and queue depth shows the loop as it begins.

*Product names and internal figures are left out on purpose.*
