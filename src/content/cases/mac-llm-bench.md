---
order: 2
name: "mac-llm-bench"
tagline: "A 114 GB model on a 48 GB MacBook, at full precision"
blurb: "Streamed a mixture-of-experts model from the SSD, then measured where every millisecond went. 3.7 → 8.3 tokens per second, with answers checked bit for bit."
tags: ["Serving", "GPU", "Open source"]
source: "mac-llm-bench"
sourceUrl: https://github.com/Nihar0071/mac-llm-bench
context: Qwen4-35B-A3B is a language model whose weights take 114 GB. A MacBook with 48 GB of memory can’t hold it, and the usual fix, rounding the weights to fewer bits, changes its answers. But the model is a “mixture of experts”. Each layer holds 256 small sub-networks, and each word uses only 8 of them. So only those 8 need to be in memory at once. The rest can wait on the SSD.
wrong: The first version produced 3.7 tokens (word pieces) per second. Fixing a one-line bug through a coding agent took 2 minutes 19 seconds.
why: Copying each expert from the SSD into a freshly made GPU buffer was slow, and cost more time than reading the disk itself. Thousands of tiny GPU operations per word added more. Coding agents also resend the whole conversation every turn, so the model kept redoing work it had already done.
fix: Read experts straight into a fixed pool of shared memory, and rewrite the model in MLX, Apple’s framework, so each layer’s experts run as one operation. Save the model’s state at message boundaries so repeated conversation is skipped. Serve several requests in one pass from a Rust scheduler.
result: "3.7 → 8.3"
unit: "tokens per second · full BF16 · M5 Pro MacBook, 48 GB"
metric:
  label: "tokens per second · M5 Pro, 48 GB"
  before: 3.7
  after: 8.3
  beforeLabel: "3.7"
  afterLabel: "8.3"
  big: "3.7 → 8.3"
---

## One change at a time

Speed while writing an answer, after a 6,500-token coding-agent prompt, with 6 GB of memory set aside for experts.

| Change | Tokens per second |
|---|---|
| First version (PyTorch) | 3.7 |
| Fixed pool of expert slots, no fresh GPU buffers | 5.7 |
| Model rewritten in MLX, a layer’s experts in one operation | 7.6 |
| Later fixes | 8.3 |

The same coding-agent bug fix went from 2 minutes 19 seconds to 41 seconds.

## Where the time goes now

| Part of each word | Milliseconds |
|---|---|
| Waiting for the SSD | ~62 |
| GPU work before choosing experts | ~31 |
| GPU work on the experts | ~25 |
| Python and bookkeeping | ~8 |

With every expert already in memory, a word takes 44 ms. So about 23 tokens per second is the ceiling on this machine, and the SSD is what stands in the way.

## Agents resend everything

A coding agent sends the whole conversation again on every turn, often 10,000 to 25,000 tokens. Most layers of this model keep a running summary instead of a full history, and a running summary can’t be cut back to an earlier point. So the server saves copies of it at each message boundary, and a new request picks up from the furthest point it shares with any saved conversation.

| Request | Time |
|---|---|
| New 4,800-token conversation | 11.2 s |
| Follow-up | 1.4 s |
| An earlier message edited | 6.7 s |
| 24,000-token agent turn, mostly seen before | 4.9 s |

Requests that arrive together share one pass through the model, so each layer reads its experts once for all of them. Four agent tasks on the same project finished in 8.5 s together, against 15.4 s one at a time.

## What didn’t help

Three standard speed-ups failed for the same reason: none of them reduces the bytes read from the SSD.

- **Guessing several words ahead and checking them together.** Each guessed word needs its own experts, so reads per word went from 120 to 122.
- **Loading the next layer’s experts early.** About a third of the guesses were wrong, and the wrong reads took SSD time the right ones needed.
- **Smarter rules for which experts to keep.** The best simple rule kept 64% of needed experts in memory, against 62% for “drop the least recently used”.

## Keeping the answers the same

Using fewer experts per word is the easy way to go faster: 4 instead of 8 gives 13.2 tokens per second instead of 8.3, but the model’s answers get measurably worse. Every change therefore goes through a quality check against the original model, comparing its predictions on fixed prompts. It passes only if the answers come out identical, or within tight limits.

## The write-up

The full story, with what worked, what didn't, and a few asks for the projects it builds on: [Running a 114 GB model on a 48 GB Mac, on X →](https://x.com/NiharR007997/status/2132265592799543489)
