"use client";

/** Error boundary de la página: el fallo típico es Mongo apagado. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-16 text-center">
      <h1 className="font-semibold">No se pudo conectar a MongoDB</h1>
      <p className="text-sm text-muted-foreground">
        ¿Está corriendo mongod en localhost:27017?
      </p>
      <button className="text-sm underline" onClick={reset}>
        Reintentar
      </button>
    </main>
  );
}
