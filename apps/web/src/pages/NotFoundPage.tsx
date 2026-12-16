import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="section not-found">
      <span className="eyebrow">ERROR 404</span>
      <h1 className="detail-title">Página no encontrada.</h1>
      <p className="notice">La dirección que buscas no existe o cambió de lugar.</p>
      <Link className="button button-primary" to="/">
        Volver al inicio
      </Link>
    </section>
  );
}
