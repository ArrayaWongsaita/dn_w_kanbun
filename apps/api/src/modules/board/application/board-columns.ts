import { Injectable } from '@nestjs/common';
import type { CardLimit } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';

export type BoardColumn = { id: string; boardId: string; cardLimit: CardLimit };

/** What other modules may know about boards. */
@Injectable()
export class BoardColumns {
  constructor(private readonly boards: BoardRepository) {}

  async getById(columnId: string): Promise<BoardColumn> {
    const board = await this.boards.getByColumnId(columnId);
    const { id, cardLimit } = board.getColumn(columnId);
    return { id, boardId: board.id, cardLimit };
  }

  async ensureBoardExists(boardId: string): Promise<void> {
    await this.boards.getById(boardId);
  }
}
