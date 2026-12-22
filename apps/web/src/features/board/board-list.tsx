"use client";

import { AddForm } from "@/shared/ui/add-form";
import { LoadFailure } from "@/shared/ui/load-failure";
import { BoardRow } from "./board-row";
import { useBoards, useCreateBoard } from "./use-boards";

export function BoardList() {
  const boards = useBoards();
  const createBoard = useCreateBoard();

  if (boards.isPending) return <p className="text-muted-foreground">Loading boards</p>;
  if (boards.isError) {
    return <LoadFailure message={boards.error.message} onRetry={() => boards.refetch()} />;
  }

  return (
    <div className="grid gap-6">
      {boards.data.length === 0 ? (
        <p>Name it below to create your first board.</p>
      ) : (
        <ul className="grid gap-2">
          {boards.data.map((board) => (
            <BoardRow key={board.id} board={board} />
          ))}
        </ul>
      )}
      <AddForm
        label="New board"
        action="Create board"
        maxLength={100}
        isPending={createBoard.isPending}
        onAdd={createBoard.mutateAsync}
      />
    </div>
  );
}
