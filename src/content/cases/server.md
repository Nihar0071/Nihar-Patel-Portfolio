---
order: 1
name: "Production LLM serving"
tagline: "Traced a stall to KV-cache memory running out"
blurb: "Evicted requests were recomputed in a loop that fed itself. An FP8 KV cache, concurrency caps and preemption alerts broke it."
tags: ["Serving"]
source: "At work, Seagate"
scene: kv
context: When a chatbot writes an answer, it keeps notes on every word so far, so it never has to reread the whole conversation for each new word. These notes, called the KV cache, live in the graphics card’s memory, and many conversations share that memory at once.
wrong: A server running language models in production stalled, and requests began to fail.
why: "Too many conversations filled the memory. To make room, the server threw away some conversations’ notes and later rebuilt them. Rebuilding meant more work, which forced more evictions: a loop that fed itself."
fix: Store the notes in a smaller number format (FP8) so more fit, cap how many conversations run at once, and add alerts that catch the loop starting.
result: "90% fewer"
unit: "pipeline failures after the fix"
metric:
  label: "pipeline failures"
  before: 100
  after: 10
  beforeLabel: "100%"
  afterLabel: "10%"
  big: "−90%"
---

## What it looked like

Too much traffic.

## What it was

A loop of thrown-away work. When the memory for notes runs out, a server has to preempt some requests: pause them and free their notes. Resuming them means computing those notes again, and that extra computing competes with everything else still running.

## What changed

- **A smaller format for the notes.** FP8 takes less memory per value, so more conversations fit.
- **A ceiling on concurrency.** Fewer requests at once means the memory is not oversubscribed.
- **Visibility.** Monitoring preemptions and queue depth shows the loop as it begins.

