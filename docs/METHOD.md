# Method: Two Lanes

From round seven every design component goes down two lanes, side by side, so each can be seen completely and independently. The operator gave this in a voice note on 2026-10-03 and confirmed it on 2026-12-09. Read it before proposing any number.

## P, the proportion lane: the operator's

The operator's own method, and the one they prefer. A shape is built from proportions, not from a grid. The canvas size does not matter (300px or 4096px); the constraints do.

### Concept one: proportions, and multipliers of them

The operator's example is a hamburger menu: three bars and two gaps, five parts stacked. On a 150px canvas, bars of 30 and gaps of 30 fill it exactly, everything in balance. Wanting tighter gaps, you do not eyeball a number: you make the gap a multiple of the bar, say 0.5x, so 15. Other multipliers are 2x, 3x, 5x, 0.33x, 0.2x. The point is that every distance is a stated relation to another, never a free pick.

Applied to the mark: the bar is one part in five of the side, with two parts above it and two below.

### Concept two: start from the most prominent component

Design the most visually dominant part first and give it priority. Every smaller part then takes its proportions from a larger one. For this mark the order is:

1. the bar, which is the foundation;
2. the vertical spikes, anchored to the square (their tip margin) and as wide as the bar;
3. the diagonal spikes, as fractions of the vertical (length) and of the bar (base);
4. the curve: how it fits its box, and the sliver it leaves.

Reusing the bar's proportion for the parts that follow is foundational. It has to look good; if it does not, refine further, by revision, until it does.

### Why

A technical viewer who can break the shape down in their head, and see how it was built, tends to like it more. Proportions make the construction legible. "Applying control to entropy" is the phrase the operator used for the alternative: picking a 4px stroke and a width that fills the space, which works, but explains nothing.

### Which fractions

- The lowest denominator that is close enough. For the bar, which is very visible, a fifth is the target because it is the easiest for an examiner to infer.
- Otherwise the base-2 scale: halves, quarters, eighths, sixteenths, up to 64ths. The operator calls this their default for anything not needing high accuracy.
- To refine, change the numerator first, then step to the next power-of-two denominator. If 7/8 is not close enough, try 15/16 or 13/16 rather than an odd denominator.
- In the P lane, fifths and their family (tenths, twentieths, fortieths) are used so fractions stay compatible with the one-fifth bar.
- A proportion may be stated against the square or against another part (the bar, the tip margin). Both are allowed; label which.

### How a change carries

In P, rules propagate. The diagonals are 3/5 of the vertical, so when the vertical grows, they grow. The diagonal base is 3/5 of the bar, so it follows the bar. This is why all six spikes stay one triangle across every bar width in round seven's I1.

## U, the unit lane: mine

The operator asked for "your preferred lane, using industry standards and conventions that you think would look the best and be the most grounded", and to show them "your best design based on the units". It is a 64-unit grid, as in round six's canon.

- Every number is a whole count of 64ths.
- Each number stands alone: a change moves only that number. The one rule shared with P is that a vertical spike's base equals the bar.
- The lane's purpose is the pixel grid. A centred bar's edges are whole pixels at size S exactly when `S x (1 - bar) / 2` is a whole number. At 16px that means a bar of 2, 4 or 6 pixels: 1/8, 1/4 or 3/8. Nothing between 1/8 and 1/4 can be crisp at 16px while centred, which is the U lane's hard limit. The industry answer is a separate small-size cut snapped to whole pixels; offered, not yet drawn.
- My U pick, round seven: the U base with diagonals 16 and base 8 (a quarter and an eighth of the side), sliver 2. See `MARK.md`.

## Variant sets

Each lane varies one thing at a time against its base, called a variant set. Values are listed in ascending order and both lanes may be merged into one order, marking each option P or U. The operator names options by set and value, for example "I1 P 7/32". Round seven's sets are listed in `REVIEWS.md` and defined in `src/marks-r7.mjs`.

## Applies to everything

The icon, the word `altered`, the stacked `altered` / `.computer` and the lockup all go down both lanes. Some work deviates from pure proportion where it must (letter spacing is still in em). Later rounds narrow each set until there are winners, then compare those winners again.
