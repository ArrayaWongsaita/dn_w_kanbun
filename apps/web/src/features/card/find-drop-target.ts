import type { Card } from "@kanbun/contracts";
import {
  closestCorners,
  pointerWithin,
  type CollisionDetection,
  type DragEndEvent,
} from "@dnd-kit/core";
import type { CardMove } from "./move-card-in-list";

export type DragData = { card: Card } | { columnId: string; columnName: string; cardCount: number };

/** Prefers a card under the pointer to the column behind it. The keyboard has no pointer. */
export const cardOrColumnUnderPointer: CollisionDetection = (args) => {
  const underPointer = pointerWithin(args);
  if (underPointer.length === 0) return closestCorners(args);
  const cards = underPointer.filter(
    ({ data }) => data?.droppableContainer.data.current?.card !== undefined,
  );
  return cards.length > 0 ? cards : underPointer;
};

export function findDropTarget({ active, over }: DragEndEvent): CardMove | null {
  const { card } = active.data.current as { card: Card };
  const target = over?.data.current as DragData | undefined;
  if (!over || !target) return null;

  if ("columnId" in target) {
    const isSameColumn = target.columnId === card.columnId;
    const position = isSameColumn ? target.cardCount - 1 : target.cardCount;
    return changed(card, { cardId: card.id, columnId: target.columnId, position });
  }

  const { columnId, position } = target.card;
  const dropsBelow = columnId !== card.columnId && isBelowMiddle(active.rect.current.translated, over.rect);
  return changed(card, { cardId: card.id, columnId, position: position + (dropsBelow ? 1 : 0) });
}

type Box = { top: number; height: number };

function isBelowMiddle(dragged: Box | null, target: Box): boolean {
  if (!dragged) return false;
  return dragged.top + dragged.height / 2 > target.top + target.height / 2;
}

function changed(card: Card, move: CardMove): CardMove | null {
  const isUnmoved = move.columnId === card.columnId && move.position === card.position;
  return isUnmoved ? null : move;
}
