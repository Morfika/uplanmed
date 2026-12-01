# Encuesta U-PlanMed

Aplicación React para diligenciar la encuesta comunitaria y guardar las respuestas en Vercel Blob. No utiliza una base de datos.

## Desarrollo local

```bash
npm install
npx vercel dev
```

Vincula el proyecto con Vercel y configura las variables locales en `.env.local` (por ejemplo, con `npx vercel env pull .env.local`). No publiques ese archivo en GitHub.

## Almacenamiento y despliegue en Vercel

1. Importa el repositorio de GitHub en Vercel.
2. Crea un almacén **privado** de Vercel Blob y conéctalo al proyecto con la variable `BLOB_READ_WRITE_TOKEN`.
3. En las variables de entorno de Vercel, configura `RESPONSES_PASSWORD` con la clave administrativa. No la guardes en el código ni en GitHub.
4. Vuelve a desplegar la aplicación.

Cada encuesta se guarda como un archivo JSON privado e independiente en Blob, para evitar que envíos simultáneos se sobrescriban. Al finalizar una encuesta no se descarga ningún archivo. En `/respuestas`, ingresa la clave administrativa para generar y descargar un Excel con una fila por respuesta.

Vercel no permite escribir archivos persistentes en la carpeta del proyecto desplegado. El almacenamiento privado de Blob conserva los JSON fuera del código; el Excel se genera cuando se solicita desde `/respuestas`.

Las respuestas se conservan como borrador en el navegador hasta que se registran correctamente. No se guardan en la base de código ni en un archivo del despliegue.

## Compilar

```bash
npm run build
```
