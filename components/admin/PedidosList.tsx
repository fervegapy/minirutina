"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import type { Pedido, EstadoPedido } from "@/types/pedido";
import { ESTADOS, labelDeEstado } from "@/lib/estado-pedido";
import { extraerNombre } from "@/lib/contacto";
import { canalDe } from "@/lib/atribucion";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const PRODUCTO_LABEL: Record<string, string> = {
  rutinas: "Tablero de Rutinas",
  recompensas: "Tablero de Recompensas",
  semana:      "Tablero Semanal",
};

// Delivery / Retiro / Digital, derived from the pedido. `direccion` is the
// authoritative signal ("Pickup — …" / "Delivery — …"); costo_envio and
// tipo_entrega are fallbacks for older / digital orders.
function resumenEntrega(p: Pedido): { label: string; cls: string } {
  const dir = p.direccion ?? "";
  if (dir.startsWith("Delivery") || (p.costo_envio ?? 0) > 0)
    return { label: "Delivery", cls: "bg-blue-50 text-blue-700 border border-blue-200" };
  if (dir.startsWith("Pickup"))
    return { label: "Retiro", cls: "bg-zinc-100 text-zinc-700 border border-zinc-200" };
  if (p.tipo_entrega === "digital")
    return { label: "Digital", cls: "bg-sky-50 text-sky-700 border border-sky-200" };
  if (p.tipo_entrega === "fisico")
    return { label: "Retiro", cls: "bg-zinc-100 text-zinc-700 border border-zinc-200" };
  return { label: "—", cls: "text-zinc-400" };
}

// Tailwind classes per state — kept here so the badge stays in B&W-ish
// neutral tones with just enough color to scan quickly.
const BADGE_CLS: Record<EstadoPedido, string> = {
  pendiente:     "bg-amber-100 text-amber-800 border border-amber-200",
  pagado:        "bg-sky-100 text-sky-800 border border-sky-200",
  en_produccion: "bg-violet-100 text-violet-800 border border-violet-200",
  enviado:       "bg-indigo-100 text-indigo-800 border border-indigo-200",
  entregado:     "bg-emerald-100 text-emerald-800 border border-emerald-200",
};

type FiltroEstado   = "todos" | EstadoPedido;
type FiltroProducto = "todos" | "rutinas" | "recompensas" | "semana";
type FiltroTipo     = "todos" | "fisico" | "digital";

const formatoFecha = (iso: string) =>
  new Date(iso).toLocaleDateString("es-PY", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });

export default function PedidosList({ pedidos }: { pedidos: Pedido[] }) {
  const [busqueda, setBusqueda]   = useState("");
  const [estadoF, setEstadoF]     = useState<FiltroEstado>("todos");
  const [productoF, setProductoF] = useState<FiltroProducto>("todos");
  const [tipoF, setTipoF]         = useState<FiltroTipo>("todos");

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return pedidos.filter((p) => {
      if (estadoF !== "todos" && p.estado !== estadoF) return false;
      if (productoF !== "todos" && p.producto !== productoF) return false;
      if (tipoF !== "todos" && p.tipo_entrega !== tipoF) return false;
      if (q) {
        const hay = `${p.nombre_nino ?? ""} ${p.contacto ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [pedidos, busqueda, estadoF, productoF, tipoF]);

  // Split into paid vs unpaid so real orders (to fulfill) don't get mixed
  // with pendientes that never completed payment.
  const pagados     = useMemo(() => filtrados.filter((p) => p.estado !== "pendiente"), [filtrados]);
  const pendientes  = useMemo(() => filtrados.filter((p) => p.estado === "pendiente"), [filtrados]);

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <Card className="bg-white">
        <CardContent className="px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <Input
                placeholder="Buscar nombre o contacto..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="pl-9 text-sm bg-white"
              />
            </div>
            <Select
              value={estadoF}
              onChange={(v) => setEstadoF(v as FiltroEstado)}
              options={[
                { value: "todos", label: "Estado: todos" },
                ...ESTADOS.map((e) => ({ value: e.id, label: e.label })),
              ]}
            />
            <Select
              value={productoF}
              onChange={(v) => setProductoF(v as FiltroProducto)}
              options={[
                { value: "todos",       label: "Producto: todos" },
                { value: "rutinas",     label: "Rutinas" },
                { value: "recompensas", label: "Recompensas" },
                { value: "semana",      label: "Semanal" },
              ]}
            />
            <Select
              value={tipoF}
              onChange={(v) => setTipoF(v as FiltroTipo)}
              options={[
                { value: "todos",   label: "Entrega: todas" },
                { value: "fisico",  label: "Física" },
                { value: "digital", label: "Digital" },
              ]}
            />
          </div>
          <p className="text-xs text-zinc-500 mt-3">
            {filtrados.length} de {pedidos.length} pedidos
          </p>
        </CardContent>
      </Card>

      {/* Dos grupos: pagados (a producir/enviar) y pendientes de pago. */}
      {filtrados.length === 0 ? (
        <Card className="bg-white overflow-hidden">
          <div className="text-center py-16 text-zinc-400 text-sm">
            No hay pedidos que coincidan con los filtros.
          </div>
        </Card>
      ) : (
        <>
          <GrupoPedidos
            titulo="Pagados"
            subtitulo="Listos para producir y enviar"
            pedidos={pagados}
            dotCls="bg-emerald-500"
          />
          <GrupoPedidos
            titulo="Pendientes de pago"
            subtitulo="Todavía no completaron el pago"
            pedidos={pendientes}
            dotCls="bg-amber-500"
          />
        </>
      )}
    </div>
  );
}

// A titled section with its own table. Hidden entirely when it has no rows
// so the screen stays clean when a filter empties one group.
function GrupoPedidos({
  titulo,
  subtitulo,
  pedidos,
  dotCls,
}: {
  titulo: string;
  subtitulo: string;
  pedidos: Pedido[];
  dotCls: string;
}) {
  if (pedidos.length === 0) return null;
  return (
    <section>
      <div className="flex items-center gap-2 mb-2 mt-2">
        <span className={`w-2 h-2 rounded-full ${dotCls}`} />
        <h2 className="text-sm font-semibold text-zinc-900">{titulo}</h2>
        <span className="text-xs text-zinc-400">· {pedidos.length}</span>
        <span className="text-xs text-zinc-400 hidden sm:inline">— {subtitulo}</span>
      </div>
      {/* Mobile: una card por pedido */}
      <div className="space-y-2 sm:hidden">
        {pedidos.map((p) => {
          const entrega = resumenEntrega(p);
          return (
            <Link
              key={p.id}
              href={`/admin/pedidos/${p.id}`}
              className="block"
            >
              <Card className="bg-white active:bg-zinc-50 transition-colors">
                <CardContent className="px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-zinc-900 truncate">
                        {p.nombre_nino ?? "—"}
                      </p>
                      <p className="text-xs text-zinc-500 truncate">
                        {extraerNombre(p.contacto) ?? "—"}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  </div>
                  <div className="flex items-center flex-wrap gap-1.5 mt-2">
                    <Badge className={BADGE_CLS[p.estado]}>
                      {labelDeEstado(p.estado)}
                    </Badge>
                    <Badge className={entrega.cls}>{entrega.label}</Badge>
                    <span className="text-xs text-zinc-500 ml-auto">
                      {formatoFecha(p.created_at)}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1.5">
                    {PRODUCTO_LABEL[p.producto] ?? p.producto}
                    {" · "}
                    <span className="font-mono">#{p.id.slice(0, 8).toUpperCase()}</span>
                  </p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Desktop / tablet: tabla */}
      <Card className="bg-white overflow-hidden hidden sm:block">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr className="text-left text-zinc-500 text-xs uppercase tracking-wider">
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">N° pedido</th>
              <th className="px-4 py-3 font-medium">Niño/a</th>
              <th className="px-4 py-3 font-medium">Padre/Madre</th>
              <th className="px-4 py-3 font-medium">Origen</th>
              <th className="px-4 py-3 font-medium">Producto</th>
              <th className="px-4 py-3 font-medium">Entrega</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium w-12"></th>
            </tr>
          </thead>
          <tbody>
            {pedidos.map((p) => {
              const entrega = resumenEntrega(p);
              return (
                <tr
                  key={p.id}
                  className="border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50 transition-colors"
                >
                  <td className="px-4 py-3 text-zinc-600 whitespace-nowrap">
                    {formatoFecha(p.created_at)}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 font-mono text-xs whitespace-nowrap">
                    #{p.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {p.nombre_nino ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">
                    {extraerNombre(p.contacto) ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">
                    {origenDe(p)}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">
                    {PRODUCTO_LABEL[p.producto] ?? p.producto}
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={entrega.cls}>{entrega.label}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={BADGE_CLS[p.estado]}>
                      {labelDeEstado(p.estado)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/pedidos/${p.id}`}
                      className="text-zinc-400 hover:text-zinc-900 transition-colors inline-flex"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </section>
  );
}

// Pedidos anteriores a la atribución (o manuales) no tienen origen.
function origenDe(p: Pedido): string {
  const a = p.atribucion;
  if (!a) return "—";
  return canalDe(a.ultimo ?? a.primero);
}

// Native select dressed up to match the shadcn Input look — keeps the
// dependency footprint small (no need to install shadcn Select).
function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="text-sm h-9 px-3 rounded-md border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-400/50 focus:border-zinc-400"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
