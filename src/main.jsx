import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import ResponsesPage from "./ResponsesPage.jsx";
import "./styles.css";

const isResponsesRoute = window.location.pathname.replace(/\/+$/, "") === "/respuestas";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {isResponsesRoute ? <ResponsesPage /> : <App />}
  </React.StrictMode>,
);
