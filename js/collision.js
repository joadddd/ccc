export function circleVsAabb(circle, rect) {
  const nearestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
  const dx = circle.x - nearestX;
  const dy = circle.y - nearestY;
  return dx * dx + dy * dy <= circle.radius * circle.radius;
}

export function hitsGround(circle, groundY) {
  return circle.y + circle.radius >= groundY;
}

export function collidesWithPipes(circle, rectangles) {
  return rectangles.some(rect => circleVsAabb(circle, rect));
}