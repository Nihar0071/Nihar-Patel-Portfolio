---
order: 3
name: "edge-npu-port"
tagline: "Will a model run on a phone NPU, and what does int8 cost?"
blurb: "Found why YOLO11n scored 0 mAP under int8 when the standard check said it was fine, then redesigned its detection head."
tags: ["Edge", "Open source"]
source: "edge-npu-port"
sourceUrl: https://github.com/Nihar0071/edge-npu-port/tree/main
scene: quant
context: Phone AI chips run fastest on small whole numbers, from −128 to 127, called int8. A model’s decimal numbers must be rounded to fit, like measuring with a coarser ruler. This tool checks whether a model survives the rounding, here YOLO11n, which spots objects in photos.
wrong: After rounding, the detector found nothing at all. Yet the standard check said the numbers looked healthy.
why: Box positions (0 to 640 pixels) and confidence scores (0 to 1) were stored together and shared one ruler. Each mark on it was about 2.5 apart, so every score rounded to 0. The check averaged over the big numbers and missed it.
fix: End the chip’s work one step earlier, before the two are mixed, and let the phone’s main processor finish the maths. A new check now flags shared rulers automatically.
result: "1.77 → 1.24 ms"
unit: "per photo on a Galaxy S25 · accuracy within 1 point of the original"
metric:
  label: "ms per image · Galaxy S25"
  before: 1.77
  after: 1.24
  beforeLabel: "1.77"
  afterLabel: "1.24"
  big: "−30%"
---

## Accuracy, step by step

Accuracy here is mAP50-95, a standard score for object detectors, measured on a 500-image sample of the COCO dataset.

| Version | Accuracy |
|---|---|
| Original, decimal numbers | 42.37 |
| Straightforward int8 | 0 |
| Final step left in decimals | 41.38 |
| Chip stops before the mix, all int8 | 41.43 |

## Speed on a real chip

Leaving the final step in decimals fixed accuracy but was costly: it took 57% of the chip’s work. Moving it to the main processor brought each photo from 1.77 ms to 1.24 ms on a Snapdragon 8 Elite.

## What the estimate got right, and wrong

The tool also predicts speed before touching hardware. On the phone chip it ranked the slowest layers well (rank correlation 0.91). On a laptop processor it under-predicted time by 42%, which is why the tool reports error bars and not only a number.
