import { Board, type BoardState } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';

export class InMemoryBoardRepository extends BoardRepository {
  private readonly states = new Map<string, BoardState>();

  async list() {
    return [...this.states.values()].map((state) => Board.restore(state));
  }

  async findById(id: string) {
    const state = this.states.get(id);
    return state ? Board.restore(state) : null;
  }

  async findByColumnId(columnId: string) {
    const boards = await this.list();
    return boards.find((board) => board.hasColumn(columnId)) ?? null;
  }

  async save(board: Board) {
    this.states.set(board.id, structuredClone(board.toState()));
  }

  async delete(id: string) {
    this.states.delete(id);
  }
}
