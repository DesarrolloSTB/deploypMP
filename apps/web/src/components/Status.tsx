import "./Status.css";

export function LoadingState({ message = "Cargando..." }: { message?: string }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function ErrorState({
  title = "Algo salió mal.",
  message,
  onRetry
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="error-box" role="alert">
      <strong>{title}</strong>
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="retry-button" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  );
}
