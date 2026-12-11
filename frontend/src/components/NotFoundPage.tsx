import { ErrorPage } from 'corbel';

interface NotFoundPageProps {
  title?: string;
  message?: string;
}

export function NotFoundPage({ title, message }: NotFoundPageProps) {
  return <ErrorPage variant="not-found" title={title} message={message} homeHref="/" className="min-h-screen" />;
}

export default NotFoundPage;
