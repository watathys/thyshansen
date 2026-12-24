/** The viewBox that puts `box` in the middle of the part of the screen no panel covers. */
export function frameBox([x, y, width, height], screen, safe) {
  const scale = Math.min(safe.width / width, safe.height / height);
  const left = safe.x + (safe.width - width * scale) / 2;
  const top = safe.y + (safe.height - height * scale) / 2;
  return [x - left / scale, y - top / scale, screen.width / scale, screen.height / scale];
}
