"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Pantalla de contraseña del ambiente de prueba (ver middleware.ts).
export default function ClavePage() {
  return (
    <Suspense>
      <Formulario />
    </Suspense>
  );
}

function Formulario() {
  const volver = useSearchParams().get("volver") ?? "/";
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError("");
    const res = await fetch("/api/clave", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clave }),
    });
    if (res.ok) {
      // Solo rutas internas, para no redirigir a otro sitio.
      window.location.href = volver.startsWith("/") && !volver.startsWith("//") ? volver : "/";
      return;
    }
    setCargando(false);
    setError("Contraseña incorrecta.");
  };

  return (
    <main className="min-h-screen bg-[#faf6e7] flex items-center justify-center px-4">
      <form onSubmit={entrar} className="w-full max-w-sm rounded-2xl border border-[#e5e7eb] bg-white p-6">
        <h1 className="text-xl font-bold text-[#22244e]">Sitio de prueba</h1>
        <p className="text-sm text-[#22244e]/60 mt-1 mb-4">
          Es una versión privada de Minirutina para el equipo. Ingresá la contraseña para verla.
        </p>
        <Input
          type="password"
          autoFocus
          autoComplete="current-password"
          placeholder="Contraseña"
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          className="h-11"
        />
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        <Button type="submit" disabled={!clave || cargando} className="w-full h-11 mt-4 bg-[#336aea] text-white font-bold">
          {cargando ? "Entrando…" : "Entrar"}
        </Button>
      </form>
    </main>
  );
}
