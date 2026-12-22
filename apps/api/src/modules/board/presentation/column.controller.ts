import { addColumn, deleteColumn, updateColumn, type RouteInput } from '@kanbun/contracts';
import { Controller, UseInterceptors } from '@nestjs/common';
import { Endpoint } from '../../../shared/http/endpoint.decorator.js';
import { OneChangeAtATime } from '../../../shared/http/one-change-at-a-time.interceptor.js';
import { AddColumn } from '../application/add-column.js';
import { DeleteColumn } from '../application/delete-column.js';
import { UpdateColumn } from '../application/update-column.js';
import { toColumnResponse } from './board.responses.js';

@Controller()
@UseInterceptors(OneChangeAtATime)
export class ColumnController {
  constructor(
    private readonly addColumn: AddColumn,
    private readonly updateColumn: UpdateColumn,
    private readonly deleteColumn: DeleteColumn,
  ) {}

  @Endpoint(addColumn)
  async add({ params, body }: RouteInput<typeof addColumn>) {
    return toColumnResponse(await this.addColumn.execute({ ...params, ...body }));
  }

  @Endpoint(updateColumn)
  async update({ params, body }: RouteInput<typeof updateColumn>) {
    return toColumnResponse(await this.updateColumn.execute({ ...params, ...body }));
  }

  @Endpoint(deleteColumn)
  async delete({ params }: RouteInput<typeof deleteColumn>) {
    await this.deleteColumn.execute(params);
  }
}
