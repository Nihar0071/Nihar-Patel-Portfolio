---
order: 5
home: false
nav: Search
layer: Also built · Search
source: Moleculic
sourceUrl: https://github.com/NiharR007/RustIngester
title: “Zapier”
accent: found nothing.
scene: graph
context: Moleculic searches past conversations three ways, by exact words, by meaning, and by following links between related ideas. It is written in Rust on top of PostgreSQL.
wrong: Searching for one product name returned no results.
why: The search padded the query with guessed related words, then filtered the results too strictly.
fix: Expand only known technical words, match them more tightly, and make the filter more forgiving.
result: 0 → 5
unit: matching messages
---

## What it looked like

A missing word. “Zapier” was in the data.

## What changed

Query expansion now applies only to a list of known technical terms, so names are searched as written. The coverage threshold for keeping a result was relaxed.

## Scale

5,741 messages from 270 conversations.
