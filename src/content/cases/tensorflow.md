---
order: 4
nav: The build
layer: Layer 4 · The build
source: TensorFlow
sourceUrl: https://github.com/tensorflow/tensorflow/pull/106143
title: A path to
accent: nowhere.
scene: build
context: TensorFlow is Google’s widely used machine learning library. Before it can run on an iPhone, its source code is compiled for Apple’s processors by a build tool called Bazel, which follows a settings file.
wrong: Building TensorFlow for Apple devices stopped with the error “no such package”.
why: The settings file pointed to a folder in Apple’s build rules that does not exist in the version TensorFlow uses. One wrong path, copied into five places.
fix: Point all five at the right folder, test each Apple target, and send the fix to TensorFlow, where it was merged.
result: 5 targets
unit: building again · merged December 2025
bridge: Four layers, four different problems. One thing in common.
---

## The error

```
no such package '@@build_bazel_apple_support//configs/platforms'
```

## The fix

In `.bazelrc`, the platform references pointed at `//configs/platforms`. In apple_support 1.24.5 they live at `//platforms`.

## Checked on

All five configurations: `ios_arm64`, `ios_arm64e`, `ios_sim_arm64`, `ios_x86_64` and `macos_arm64`.
