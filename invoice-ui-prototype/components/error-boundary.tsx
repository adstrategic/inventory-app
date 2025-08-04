import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  error: Error;
}

export const ErrorBoundary = ({ error }: ErrorBoundaryProps) => {
  return (
    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
      <h3 className="font-bold">Error loading suppliers</h3>
      <p className="mt-1">{error.message}</p>
      <Button
        onClick={() => window.location.reload()}
        className="mt-2 bg-red-600 hover:bg-red-700"
        size="sm"
      >
        Retry
      </Button>
    </div>
  );
};
