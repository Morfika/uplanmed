import React, { useState } from "react";

export default function ResponsesPage() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function downloadResponses(event) {
    event.preventDefault();
    setIsLoading(true);
    setMessage("");
    setHasError(false);

    try {
      const response = await fetch("/api/respuestas", {
        headers: { Authorization: `Bearer ${password}` },
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "No se pudo generar el archivo.");
      }

      const workbook = await response.blob();
      const url = URL.createObjectURL(workbook);
      const link = document.createElement("a");
      link.href = url;
      link.download = "U-PlanMed_respuestas.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("El archivo Excel se generó y descargó correctamente.");
    } catch (error) {
      setHasError(true);
      setMessage(error instanceof Error ? error.message : "No se pudo generar el archivo.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a aria-label="U-PlanMed, inicio" className="brand" href="/">
          <span><strong>U-PlanMed</strong><small>Respuestas</small></span>
        </a>
      </header>
      <main className="responses-admin">
        <span className="eyebrow">ADMINISTRACIÓN</span>
        <h1>Respuestas de la encuesta</h1>
        <p>Ingrese la clave para generar el Excel con las respuestas registradas.</p>
        <form className="responses-admin__form" onSubmit={downloadResponses}>
          <label className="field-label" htmlFor="responses-password">Clave de acceso</label>
          <input
            autoComplete="current-password"
            id="responses-password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
          <button className="button button--primary" disabled={isLoading} type="submit">
            {isLoading ? "Generando Excel…" : "Descargar Excel"}
          </button>
        </form>
        {message && <p className={`save-message ${hasError ? "save-message--error" : ""}`} role="status">{message}</p>}
      </main>
    </div>
  );
}
