import {
  createBoard,
  deleteBoard,
  getBoard,
  listBoards,
  renameBoard,
  type RouteInput,
} from '@kanbun/contracts';
import { Controller, UseInterceptors } from '@nestjs/common';
import { Endpoint } from '../../../shared/http/endpoint.decorator.js';
import { OneChangeAtATime } from '../../../shared/http/one-change-at-a-time.interceptor.js';
import { CreateBoard } from '../application/create-board.js';
import { DeleteBoard } from '../application/delete-board.js';
import { GetBoard } from '../application/get-board.js';
import { ListBoards } from '../application/list-boards.js';
import { RenameBoard } from '../application/rename-board.js';
import { toBoardResponse, toBoardSummary } from './board.responses.js';

@Controller()
@UseInterceptors(OneChangeAtATime)
export class BoardController {
  constructor(
    private readonly listBoards: ListBoards,
    private readonly getBoard: GetBoard,
    private readonly createBoard: CreateBoard,
    private readonly renameBoard: RenameBoard,
    private readonly deleteBoard: DeleteBoard,
  ) {}

  @Endpoint(listBoards)
  async list() {
    const boards = await this.listBoards.execute();
    return boards.map(toBoardSummary);
  }

  @Endpoint(getBoard)
  async get({ params }: RouteInput<typeof getBoard>) {
    return toBoardResponse(await this.getBoard.execute(params));
  }

  @Endpoint(createBoard)
  async create({ body }: RouteInput<typeof createBoard>) {
    return toBoardSummary(await this.createBoard.execute(body));
  }

  @Endpoint(renameBoard)
  async rename({ params, body }: RouteInput<typeof renameBoard>) {
    return toBoardSummary(await this.renameBoard.execute({ ...params, ...body }));
  }

  @Endpoint(deleteBoard)
  async delete({ params }: RouteInput<typeof deleteBoard>) {
    await this.deleteBoard.execute(params);
  }
}
