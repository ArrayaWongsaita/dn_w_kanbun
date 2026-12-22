import type { BoardSummary } from "@kanbun/contracts";
import Link from "next/link";
import { useState } from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ConfirmDelete } from "@/shared/ui/confirm-delete";
import { OptionsMenu } from "@/shared/ui/options-menu";
import { RenameBoardDialog } from "./rename-board-dialog";
import { useDeleteBoard } from "./use-boards";

export function BoardRow({ board: { id, name } }: { board: BoardSummary }) {
  const deleteBoard = useDeleteBoard(id);
  const [openDialog, setOpenDialog] = useState<"rename" | "delete" | null>(null);
  const close = () => setOpenDialog(null);

  return (
    <li className="flex items-center gap-2 rounded-md bg-card pr-2 shadow-xs">
      <Link
        href={`/boards/${id}`}
        className="min-w-0 flex-1 rounded-md px-4 py-3 text-lg font-medium wrap-anywhere hover:underline"
      >
        {name}
      </Link>
      <OptionsMenu of={name}>
        <DropdownMenuItem onSelect={() => setOpenDialog("rename")}>Rename</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => setOpenDialog("delete")}>
          Delete
        </DropdownMenuItem>
      </OptionsMenu>
      {openDialog === "rename" && <RenameBoardDialog boardId={id} name={name} onClose={close} />}
      <ConfirmDelete
        what="board"
        name={name}
        consequence="All of its columns and cards will be deleted too. This cannot be undone."
        isOpen={openDialog === "delete"}
        onOpenChange={close}
        onConfirm={() => deleteBoard.mutate()}
      />
    </li>
  );
}
