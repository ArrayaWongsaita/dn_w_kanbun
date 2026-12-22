import { Button } from "@/components/ui/button";

type LoadFailureProps = { message: string; onRetry: () => void };

export function LoadFailure({ message, onRetry }: LoadFailureProps) {
  return (
    <div role="alert" className="grid justify-items-start gap-3">
      <p>{message}</p>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
