import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { get, list, put } from "@vercel/blob";
import { createWorkbook } from "../src/workbook.js";

const RESPONSE_PREFIX = "u-planmed/respuestas/";
const MAX_REQUEST_BYTES = 250_000;
const MAX_COLUMNS = 300;
const MAX_CELL_LENGTH = 10_000;

function isValidPassword(request) {
  const expected = process.env.RESPONSES_PASSWORD;
  const authorization = request.headers.authorization;
  if (!expected || typeof authorization !== "string") return false;

  const match = authorization.match(/^Bearer (.+)$/);
  if (!match) return false;

  const expectedHash = createHash("sha256").update(expected).digest();
  const providedHash = createHash("sha256").update(match[1]).digest();
  return timingSafeEqual(expectedHash, providedHash);
}

function validColumns(columns) {
  return Array.isArray(columns)
    && columns.length > 0
    && columns.length <= MAX_COLUMNS
    && columns.every((column) => (
      Array.isArray(column)
      && column.length === 2
      && typeof column[0] === "string"
      && column[0].length <= 250
      && typeof column[1] === "string"
      && column[1].length <= MAX_CELL_LENGTH
    ));
}

async function saveResponse(request, response) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return response.status(503).json({ error: "El almacenamiento de respuestas no está configurado." });
  }

  if (!request.headers["content-type"]?.includes("application/json")) {
    return response.status(415).json({ error: "Se esperaba una solicitud JSON." });
  }

  const body = request.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return response.status(400).json({ error: "La respuesta enviada no es válida." });
  }

  const serialized = JSON.stringify(body);
  if (Buffer.byteLength(serialized, "utf8") > MAX_REQUEST_BYTES) {
    return response.status(413).json({ error: "La respuesta supera el tamaño permitido." });
  }

  if (body.consentimiento !== "Sí" || !validColumns(body.columns)) {
    return response.status(400).json({ error: "La respuesta no contiene el consentimiento o los campos requeridos." });
  }

  const receivedAt = new Date().toISOString();
  const pathname = `${RESPONSE_PREFIX}${receivedAt.slice(0, 10)}-${randomUUID()}.json`;
  await put(pathname, JSON.stringify({ receivedAt, columns: body.columns }), {
    access: "private",
    contentType: "application/json",
  });

  return response.status(201).json({ saved: true });
}

async function readResponses() {
  const records = [];
  let cursor;
  let hasMore = true;

  while (hasMore) {
    const page = await list({ prefix: RESPONSE_PREFIX, cursor, limit: 1000 });
    const pageRecords = await Promise.all(page.blobs.map(async (blob) => {
      const result = await get(blob.pathname, { access: "private", useCache: false });
      if (!result || result.statusCode !== 200 || !result.stream) {
        throw new Error(`No se pudo leer la respuesta guardada: ${blob.pathname}`);
      }

      const record = JSON.parse(await new Response(result.stream).text());
      if (
        typeof record.receivedAt !== "string"
        || !validColumns(record.columns)
      ) {
        throw new Error(`La respuesta guardada tiene un formato no válido: ${blob.pathname}`);
      }
      return record;
    }));
    records.push(...pageRecords);
    hasMore = page.hasMore;
    cursor = page.cursor;
    if (hasMore && !cursor) throw new Error("No se pudo continuar la lectura de respuestas guardadas.");
  }

  return records.sort((first, second) => first.receivedAt.localeCompare(second.receivedAt));
}

async function exportResponses(request, response) {
  if (!process.env.RESPONSES_PASSWORD) {
    return response.status(503).json({ error: "El acceso a respuestas no está configurado." });
  }
  if (!isValidPassword(request)) {
    return response.status(401).json({ error: "La clave es incorrecta." });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return response.status(503).json({ error: "El almacenamiento de respuestas no está configurado." });
  }

  const records = await readResponses();
  const questionHeaders = [...new Set(records.flatMap((record) => record.columns.map(([label]) => label)))];
  const headers = ["Fecha de recepción", ...questionHeaders];
  const rows = records.map((record) => {
    const valuesByHeader = new Map(record.columns);
    return [record.receivedAt, ...questionHeaders.map((header) => valuesByHeader.get(header) || "")];
  });
  const file = Buffer.from(createWorkbook(headers, rows));

  response.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  response.setHeader("Content-Disposition", 'attachment; filename="U-PlanMed_respuestas.xlsx"');
  response.setHeader("Cache-Control", "private, no-store");
  return response.status(200).send(file);
}

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  try {
    if (request.method === "POST") return await saveResponse(request, response);
    if (request.method === "GET") return await exportResponses(request, response);
    response.setHeader("Allow", "GET, POST");
    return response.status(405).json({ error: "Método no permitido." });
  } catch (error) {
    console.error("Error al procesar las respuestas de U-PlanMed.", error);
    return response.status(500).json({ error: "No se pudo procesar la solicitud. Inténtelo de nuevo." });
  }
}
