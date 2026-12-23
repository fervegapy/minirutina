"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Props { pedidoId: string; total: number; etiqueta: string }

export default function ResumePayButton(props: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const pagar = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/checkout/create-session", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ pedidoId: props.pedidoId, totalVisto: props.total }),
      });
      const json = await res.json();
      if (json.ok && json.url) {
        window.location.href = json.url;
        return;
      }
      throw new Error(json.error ?? "No se pudo iniciar el pago.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo iniciar el pago.");
      setLoading(false);
    }
  };

  return (
    <div>
      <Button
        onClick={pagar}
        disabled={loading}
        className="w-full bg-[#336aea] hover:bg-[#2856c7] text-white font-semibold rounded-full border-0 text-base h-14"
      >
        {loading ? "Redirigiendo…" : `Pagar ${props.etiqueta}`}
      </Button>
      {error && <p className="text-base font-medium text-[#a3281f] text-center mt-3">{error}</p>}
    </div>
  );
}
