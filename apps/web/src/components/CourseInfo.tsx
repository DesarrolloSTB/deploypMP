import { version } from "../../package.json";
import { deploymentName } from "../lib/host";
import "./CourseInfo.css";

// Data the "Hola Mundo" assignment requires on every deployment.
export function CourseInfo() {
  return (
    <section className="course-info" aria-label="Datos del proyecto">
      <p>
        <strong>¡Hola Mundo!</strong> Desplegado en{" "}
        <strong>{deploymentName() ?? "entorno local"}</strong> · Versión {version}
      </p>
      <p>
        Universidad Central del Ecuador · Carrera de Ingeniería en Sistemas de Información ·
        Asignatura de Programación Web
      </p>
      <p>Grupo 1: Esteban Alexander Narváez Pantoja, Bruno Nicolas Sampedro Guamani y Luis Daniel Tumbaco Pullopaxi</p>
    </section>
  );
}
