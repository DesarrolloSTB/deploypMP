import { Link } from "react-router-dom";

interface NotFoundPageProps {
  title?: string;
  message?: string;
  linkLabel?: string;
}

/** 404 page. Used for unknown routes and for unknown platforms (DEP-76). */
export function NotFoundPage({
  title = "Página no encontrada.",
  message = "La dirección que buscas no existe o cambió de lugar.",
  linkLabel = "Volver al inicio"
}: NotFoundPageProps) {
  return (
    <section className="section not-found">
      <span className="eyebrow">ERROR 404</span>
      <h1 className="detail-title">{title}</h1>
      <p className="notice">{message}</p>
      <Link className="button button-primary" to="/">
        {linkLabel}
      </Link>
    </section>
  );
}
