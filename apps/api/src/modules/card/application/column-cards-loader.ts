import { Injectable } from '@nestjs/common';
import { BoardColumns } from '../../board/application/board-columns.js';
import { CardRepository } from '../domain/card.repository.js';
import { ColumnCards } from '../domain/column-cards.js';

@Injectable()
export class ColumnCardsLoader {
  constructor(
    private readonly boardColumns: BoardColumns,
    private readonly cards: CardRepository,
  ) {}

  async load(columnId: string): Promise<ColumnCards> {
    const column = await this.boardColumns.getById(columnId);
    return new ColumnCards(column, await this.cards.listByColumn(columnId));
  }

  async loadHolding(cardId: string): Promise<ColumnCards> {
    const card = await this.cards.getById(cardId);
    return this.load(card.columnId);
  }
}
