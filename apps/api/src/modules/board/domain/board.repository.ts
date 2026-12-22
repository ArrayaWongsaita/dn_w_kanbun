import type { Board } from './board.js';
import { BoardNotFoundError, ColumnNotFoundError } from './board.errors.js';

export abstract class BoardRepository {
  abstract list(): Promise<Board[]>;
  abstract findById(id: string): Promise<Board | null>;
  abstract findByColumnId(columnId: string): Promise<Board | null>;
  abstract save(board: Board): Promise<void>;
  abstract delete(id: string): Promise<void>;

  async getById(id: string): Promise<Board> {
    const board = await this.findById(id);
    if (!board) throw new BoardNotFoundError();
    return board;
  }

  async getByColumnId(columnId: string): Promise<Board> {
    const board = await this.findByColumnId(columnId);
    if (!board) throw new ColumnNotFoundError();
    return board;
  }
}
