---
order: 2
name: "vllm-mps"
tagline: "vLLM’s paged KV cache, on Apple Silicon"
blurb: "Profiling found a tiny tensor rebuilt every step at ~90× its CUDA cost. Cached it, warmed up the GPU at startup, batched decode."
tags: ["Serving", "GPU", "Open source"]
source: "vllm-mps"
sourceUrl: https://github.com/Nihar0071/vllm_mps
scene: tensor
context: vLLM, a popular open-source tool for serving models, stores those notes in small fixed-size blocks, like pages in a notebook, so no memory is wasted. It runs only on NVIDIA graphics cards. This project rebuilt the idea for the graphics chip inside a Mac.
wrong: The first working version produced just 6.5 tokens (word pieces) per second.
why: At every step the code built a small list of block numbers from scratch. On a Mac’s GPU that costs about 90× more than on NVIDIA’s, and it happened constantly. The GPU also compiled its programs during the first request.
fix: Build the list once and reuse it, warm the GPU up at startup, and handle eight requests together.
result: "6.5 → 22.5"
unit: "tokens per second · TinyLlama on an M1 MacBook Air"
metric:
  label: "tokens per second · M1 MacBook Air"
  before: 6.5
  after: 22.5
  beforeLabel: "6.5"
  afterLabel: "22.5"
  big: "6.5 → 22.5"
---

## Setup

TinyLlama 1.1B on a MacBook Air with an M1 chip and 8 GB of memory, using Apple’s MPS backend.

## One change at a time

| Change | Tokens per second | Gain |
|---|---|---|
| Starting point, first version | 6.5 | |
| Compile GPU programs at startup | 8.6 | +32% |
| Cache the block-number list | 15.4 | +79% |
| Decode eight requests together | 22.5 | +46% |

The last row is throughput across eight requests, not the speed of a single one.

## The surprise

Creating a small index tensor took about 0.9 ms on MPS, roughly 90 times its cost on CUDA. It sat inside a loop that ran many times per token, so a line that looks free was one of the most expensive in the program.

## A second lesson

A Metal memory barrier inside one group of threads does not make writes visible to other groups. A custom GPU kernel read stale data until each group wrote its own copy.
