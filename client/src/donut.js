// Turns counts into donut segments. start and size are percentages of the ring, clockwise from the top.
export function donutSegments(items) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  let start = 0;
  return items.filter((item) => item.count > 0).map((item) => {
    const size = (item.count / total) * 100;
    const segment = { ...item, start, size };
    start += size;
    return segment;
  });
}

// The point at a percentage of the way round a circle centred on 0,0.
export function pointOnRing(percent, radius) {
  const angle = (percent / 100) * 2 * Math.PI;
  return { x: radius * Math.sin(angle), y: -radius * Math.cos(angle) };
}
