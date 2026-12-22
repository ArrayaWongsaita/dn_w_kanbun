import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import { Board } from '../domain/board.js';
import { BoardRepository } from '../domain/board.repository.js';

const withColumns = { columns: { orderBy: { position: 'asc' } } } as const;

@Injectable()
export class PrismaBoardRepository extends BoardRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async list() {
    const rows = await this.prisma.board.findMany({
      include: withColumns,
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((row) => Board.restore(row));
  }

  async findById(id: string) {
    const row = await this.prisma.board.findUnique({ where: { id }, include: withColumns });
    return row && Board.restore(row);
  }

  async findByColumnId(columnId: string) {
    const row = await this.prisma.board.findFirst({
      where: { columns: { some: { id: columnId } } },
      include: withColumns,
    });
    return row && Board.restore(row);
  }

  async save(board: Board) {
    const { id, name, createdAt } = board;
    const columns = board.columns.map((column, position) => ({
      ...column,
      position,
      boardId: id,
    }));

    await this.prisma.$transaction([
      this.prisma.board.upsert({
        where: { id },
        create: { id, name, createdAt },
        update: { name },
      }),
      this.prisma.column.deleteMany({
        where: { boardId: id, id: { notIn: columns.map((column) => column.id) } },
      }),
      ...columns.map((column) =>
        this.prisma.column.upsert({
          where: { id: column.id },
          create: column,
          update: column,
        }),
      ),
    ]);
  }

  async delete(id: string) {
    await this.prisma.board.delete({ where: { id } });
  }
}
