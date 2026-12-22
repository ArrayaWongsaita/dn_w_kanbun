import { Injectable } from '@nestjs/common';
import { BoardColumns } from '../../board/application/board-columns.js';
import type { Card } from '../domain/card.js';
import { CardRepository } from '../domain/card.repository.js';

@Injectable()
export class ListCards {
  constructor(
    private readonly boardColumns: BoardColumns,
    private readonly cards: CardRepository,
  ) {}

  async execute({ boardId }: { boardId: string }): Promise<Card[]> {
    await this.boardColumns.ensureBoardExists(boardId);
    return this.cards.listByBoard(boardId);
  }
}
