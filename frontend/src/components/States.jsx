export function LoadingState({ label = 'Loading content' }) {
  return <div className="state-message" role="status"><span className="spinner" />{label}…</div>;
}

export function EmptyState({ children = 'No content is available yet.' }) {
  return <div className="state-message">{children}</div>;
}

export function ErrorState({ children = 'We could not load this content. Please try again.' }) {
  return <div className="state-message state-error" role="alert">{children}</div>;
}
