import { ApiError } from '../api/client';
import NotFound from '../pages/NotFound';
import './ErrorMessage.css';

function ErrorMessage({ error, onRetry }: { error: Error; onRetry: () => void }) {
  if (error instanceof ApiError && error.status === 404) return <NotFound />;

  return (
    <div role="alert" className="error-message">
      <p>Something went wrong while loading this page.</p>
      <button type="button" className="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export default ErrorMessage;
