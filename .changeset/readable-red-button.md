---
"@shiftbloom-studio/circadian-ui": patch
---

The default destructive (red) button now reaches a 4.5:1 contrast ratio in every phase. The default red is 1 to 2 points darker, and `ensureContrast` no longer gives up when text is already pure white or black: it moves the accent or destructive fill, or switches the text on page surfaces to the other end of the scale.

Custom palettes can look slightly different after this update: an `accent` or `destructive` color that is too close to its pure white or black text now comes back a little darker or lighter. Set `accessibility.enforceContrast` to `false` to keep your colors as they are.
