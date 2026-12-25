const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/**
 * Shows part of a word through an ordered-dither mask. `level` runs from 0 (gone) to 1 (all there),
 * filling in from the first letter to the last. `grain` is the pixel size; at 0 the word just fades.
 */
export function ditherText(word: HTMLElement, level: number, grain: number) {
  const partial = level > 0 && level < 1;
  if (!partial || grain <= 0) {
    word.style.maskImage = "";
    word.style.opacity = String(level);
    return;
  }

  const cols = Math.ceil((word.offsetWidth + 2) / grain);
  const rows = Math.ceil(word.offsetHeight / grain);
  // Drawn at the screen's resolution, so the pixels keep hard edges.
  const cell = Math.max(1, Math.round(grain * Math.min(3, devicePixelRatio)));
  const mask = document.createElement("canvas");
  mask.width = cols * cell;
  mask.height = rows * cell;
  const ctx = mask.getContext("2d")!;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const turn = 0.55 * (BAYER[(y % 4) * 4 + (x % 4)] / 16) + 0.45 * (x / cols);
      if (turn < level) ctx.fillRect(x * cell, y * cell, cell, cell);
    }
  }
  word.style.opacity = "1";
  word.style.maskRepeat = "no-repeat";
  word.style.maskSize = `${cols * grain}px ${rows * grain}px`;
  word.style.maskImage = `url(${mask.toDataURL()})`;
}
