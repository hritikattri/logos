import { LoaderCircle } from 'lucide-react';
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spinner" size={21} />
      Opening your workbench…
    </div>
  );
}
export function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="error-state" role="alert">
      <h2>Couldn’t reach your workspace.</h2>
      <p>{message}</p>
      <p>Keep the logos process running, then try again.</p>
      <button className="button" onClick={retry}>
        Try again
      </button>
    </div>
  );
}
