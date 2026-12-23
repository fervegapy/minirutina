"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export interface FilaFeedback {
  id: string; created_at: string; tipo: "comentario" | "calificacion";
  motivo: string | null; puntaje: number | null; texto: string | null; pantalla: string | null;
  pedido_id: string | null;
}

const FILTROS = [
  { id: "todos",        label: "Todos" },
  { id: "calificacion", label: "Calificaciones" },
  { id: "idea",         label: "Ideas" },
  { id: "error",        label: "Algo no anda" },
  { id: "otro",         label: "Otra cosa" },
] as const;
type Filtro = (typeof FILTROS)[number]["id"];

const entra = (f: FilaFeedback, filtro: Filtro) =>
  filtro === "todos" ? true
  : filtro === "calificacion" ? f.tipo === "calificacion"
  : f.tipo === "comentario" && (f.motivo ?? "otro") === filtro;

/** Resumen de calificaciones arriba; abajo, todo lo que llegó, con filtros. */
export default function FeedbackView({ filas }: { filas: FilaFeedback[] }) {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const notas = filas.flatMap((f) => (f.puntaje ? [f.puntaje] : []));
  const promedio = notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null;
  const visibles = filas.filter((f) => entra(f, filtro));

  return (
    <div className="space-y-5">
      <Card className="bg-white">
        <CardContent className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-10">
          <div>
            <p className="text-3xl font-semibold tabular-nums text-zinc-900">
              {promedio === null ? "–" : promedio.toLocaleString("es-PY", { maximumFractionDigits: 1 })}
              <span className="text-base font-normal text-zinc-500"> de 5</span>
            </p>
            <p className="text-sm text-zinc-500">
              {notas.length === 1 ? "1 calificación" : `${notas.length} calificaciones`}
            </p>
          </div>
          <ul className="flex-1 space-y-1">
            {[5, 4, 3, 2, 1].map((n) => {
              const cuantas = notas.filter((x) => x === n).length;
              return (
                <li key={n} className="flex items-center gap-3 text-xs text-zinc-600 tabular-nums">
                  <span className="w-3">{n}</span>
                  <span className="flex-1 h-2 rounded-full bg-zinc-100 overflow-hidden">
                    <span className="block h-full rounded-full bg-[#336aea]" style={{ width: `${notas.length ? (cuantas / notas.length) * 100 : 0}%` }} />
                  </span>
                  <span className="w-6 text-right">{cuantas}</span>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <Button key={f.id} type="button" variant={filtro === f.id ? "default" : "outline"} aria-pressed={filtro === f.id}
            onClick={() => setFiltro(f.id)} className="h-10 rounded-full px-4">
            {f.label} <span className="tabular-nums opacity-70">{filas.filter((x) => entra(x, f.id)).length}</span>
          </Button>
        ))}
      </div>

      {visibles.length === 0 ? (
        <p className="text-sm text-zinc-500">
          {filas.length === 0 ? "Todavía no llegó ninguno. Van a aparecer acá apenas alguien escriba o califique." : "No hay ninguno de este tipo."}
        </p>
      ) : (
        <ul className="space-y-2">
          {visibles.map((f) => (
            <li key={f.id} className="rounded-xl border border-zinc-200 bg-white p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                <Badge variant="outline">{f.puntaje ? `${f.puntaje} de 5` : FILTROS.find((x) => x.id === (f.motivo ?? "otro"))?.label}</Badge>
                <span>{new Date(f.created_at).toLocaleString("es-PY", { timeZone: "America/Asuncion", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                {f.pantalla && <span>{f.pantalla}</span>}
                {f.pedido_id && <Link href={`/admin/pedidos/${f.pedido_id}`} className="underline">Ver pedido</Link>}
              </div>
              <p className="mt-2 text-sm text-zinc-800 whitespace-pre-wrap">{f.texto ?? "Sin comentario."}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
