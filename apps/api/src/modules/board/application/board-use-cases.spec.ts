import { BoardNotFoundError, ColumnNotFoundError } from '../domain/board.errors.js';
import { InMemoryBoardRepository } from '../testing/in-memory-board.repository.js';
import { AddColumn } from './add-column.js';
import { BoardColumns } from './board-columns.js';
import { CreateBoard } from './create-board.js';
import { DeleteBoard } from './delete-board.js';
import { DeleteColumn } from './delete-column.js';
import { GetBoard } from './get-board.js';
import { ListBoards } from './list-boards.js';
import { RenameBoard } from './rename-board.js';
import { UpdateColumn } from './update-column.js';

describe('board use cases', () => {
  let boards: InMemoryBoardRepository;

  beforeEach(() => {
    boards = new InMemoryBoardRepository();
  });

  const createBoard = (name = 'Work') => new CreateBoard(boards).execute({ name });
  const addColumn = (boardId: string, name: string, cardLimit?: number) =>
    new AddColumn(boards).execute({ boardId, name, cardLimit });

  it('creates a board and lists it', async () => {
    await createBoard('Work');

    const names = (await new ListBoards(boards).execute()).map(({ name }) => name);

    expect(names).toEqual(['Work']);
  });

  it('gets a board', async () => {
    const { id } = await createBoard();

    expect((await new GetBoard(boards).execute({ boardId: id })).name).toBe('Work');
  });

  it('renames a board', async () => {
    const { id } = await createBoard();

    await new RenameBoard(boards).execute({ boardId: id, name: 'Home' });

    expect((await boards.findById(id))?.name).toBe('Home');
  });

  it('deletes a board', async () => {
    const { id } = await createBoard();

    await new DeleteBoard(boards).execute({ boardId: id });

    expect(await boards.findById(id)).toBeNull();
  });

  it('adds a column', async () => {
    const { id } = await createBoard();

    await addColumn(id, 'Todo', 3);

    expect((await boards.findById(id))?.columns).toMatchObject([{ name: 'Todo', cardLimit: 3 }]);
  });

  it('updates name, limit and position together', async () => {
    const { id } = await createBoard();
    await addColumn(id, 'Todo');
    const doing = (await addColumn(id, 'Doing')).column;

    const updated = await new UpdateColumn(boards).execute({
      columnId: doing.id,
      name: 'In progress',
      cardLimit: 2,
      position: 0,
    });

    expect(updated).toEqual({
      column: { id: doing.id, name: 'In progress', cardLimit: 2 },
      position: 0,
    });
  });

  it('keeps what a column update leaves out', async () => {
    const { id } = await createBoard();
    const { column } = await addColumn(id, 'Todo', 3);

    const updated = await new UpdateColumn(boards).execute({ columnId: column.id, name: 'Next' });

    expect(updated.column).toEqual({ id: column.id, name: 'Next', cardLimit: 3 });
  });

  it('deletes a column', async () => {
    const { id } = await createBoard();
    const { column } = await addColumn(id, 'Todo');

    await new DeleteColumn(boards).execute({ columnId: column.id });

    expect((await boards.findById(id))?.columns).toEqual([]);
  });

  it('describes a column for other modules', async () => {
    const { id } = await createBoard();
    const { column } = await addColumn(id, 'Todo', 3);

    expect(await new BoardColumns(boards).getById(column.id)).toEqual({
      id: column.id,
      boardId: id,
      cardLimit: 3,
    });
  });

  it('reports an unknown board', async () => {
    const boardId = 'nope';

    await expect(new GetBoard(boards).execute({ boardId })).rejects.toThrow(BoardNotFoundError);
    await expect(new RenameBoard(boards).execute({ boardId, name: 'Home' })).rejects.toThrow(BoardNotFoundError);
    await expect(new DeleteBoard(boards).execute({ boardId })).rejects.toThrow(BoardNotFoundError);
    await expect(addColumn(boardId, 'Todo')).rejects.toThrow(BoardNotFoundError);
    await expect(new BoardColumns(boards).ensureBoardExists(boardId)).rejects.toThrow(BoardNotFoundError);
  });

  it('reports an unknown column', async () => {
    const columnId = 'nope';

    await expect(new UpdateColumn(boards).execute({ columnId, name: 'New' })).rejects.toThrow(ColumnNotFoundError);
    await expect(new DeleteColumn(boards).execute({ columnId })).rejects.toThrow(ColumnNotFoundError);
    await expect(new BoardColumns(boards).getById(columnId)).rejects.toThrow(ColumnNotFoundError);
  });
});
