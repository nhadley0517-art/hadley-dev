/** A rounded rectangle as SVG path data. */
function roundRect(x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  return `M${x + r},${y}H${x + w - r}a${r},${r} 0 0 1 ${r},${r}V${y + h - r}a${r},${r} 0 0 1 ${-r},${r}H${x + r}a${r},${r} 0 0 1 ${-r},${-r}V${y + r}a${r},${r} 0 0 1 ${r},${-r}Z`;
}

/**
 * A 40px icon plate, a name tag, and the thread of liquid between them, as one path. The thread
 * leaves the plate wide, pinches to a hairline, and flares into the tag. `poured` is how far the
 * tag has come out, 0 to 1.
 */
export function pouredTag(y: number, plateHeight: number, tagWidth: number, poured: number) {
  const plate = roundRect(0, y, 40, plateHeight, 10);
  const width = tagWidth * poured;
  if (width < 2) return plate;

  const left = 40 + 18 * poured;
  const cy = y + plateHeight / 2;
  const tag = roundRect(left, cy - 12, width, 24, 6);
  if (left < 41) return plate + tag;

  // Half-heights of the thread at the plate, at its waist, and at the tag.
  const a = 5.5;
  const waist = 1.1;
  const b = 4;
  const x0 = 39.5;
  const x1 = left + 0.5;
  const mid = (x0 + x1) / 2;
  const near = (mid - x0) * 0.12;
  const far = (mid - x0) * 0.55;
  const thread =
    `M${x0},${cy - a}C${x0 + near},${cy - waist} ${mid - far},${cy - waist} ${mid},${cy - waist}` +
    `C${mid + far},${cy - waist} ${x1 - near},${cy - waist} ${x1},${cy - b}V${cy + b}` +
    `C${x1 - near},${cy + waist} ${mid + far},${cy + waist} ${mid},${cy + waist}` +
    `C${mid - far},${cy + waist} ${x0 + near},${cy + waist} ${x0},${cy + a}Z`;
  return plate + thread + tag;
}
