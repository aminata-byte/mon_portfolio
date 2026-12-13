import type { MoveDirection } from "./limits";

/**
 * Nouvel ordre après déplacement d'un élément d'un cran : renvoie les positions 0..n-1
 * de toute la liste (ce qui répare au passage des sortOrder en double ou troués).
 * null si l'élément est absent ou déjà en bout de liste.
 */
export function reorder(
  orderedIds: readonly string[],
  id: string,
  direction: MoveDirection,
): { id: string; sortOrder: number }[] | null {
  const index = orderedIds.indexOf(id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= orderedIds.length) return null;
  const swapped = orderedIds.map((value, position) =>
    position === index ? orderedIds[target]! : position === target ? id : value,
  );
  return swapped.map((value, sortOrder) => ({ id: value, sortOrder }));
}

export function isMoveDirection(value: unknown): value is MoveDirection {
  return value === "up" || value === "down";
}
