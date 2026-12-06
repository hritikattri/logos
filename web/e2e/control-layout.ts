import { expect, type Locator } from '@playwright/test';
export async function expectControlsFit(panel: Locator, context: string, hitTest = false) {
  const collisions = await panel.evaluate((el, checkHit) => {
    const boxes = Array.from(el.querySelectorAll('select, input'));
    return boxes.flatMap((input) => {
      const box = input.getBoundingClientRect();
      const cell = input.closest('.experiment-select, .lg-range')!.getBoundingClientRect();
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      const intersects = boxes.some((other) => {
        if (other === input) return false;
        const b = other.getBoundingClientRect();
        return box.left < b.right && box.right > b.left && box.top < b.bottom && box.bottom > b.top;
      });
      return intersects ||
        box.left < cell.left - 1 ||
        box.right > cell.right + 1 ||
        (checkHit && hit !== input)
        ? [input.outerHTML.slice(0, 100)]
        : [];
    });
  }, hitTest);
  expect(collisions, 'controls at ' + context).toEqual([]);
}
