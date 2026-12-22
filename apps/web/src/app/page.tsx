import { SignedInUser } from "@/features/auth/signed-in-user";
import { BoardList } from "@/features/board/board-list";

export default function BoardsPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-6 py-16">
      <div className="mb-8 flex items-center justify-between gap-6">
        <h1 className="text-3xl font-semibold tracking-tight">Boards</h1>
        <SignedInUser />
      </div>
      <BoardList />
    </main>
  );
}
