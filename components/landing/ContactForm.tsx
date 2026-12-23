"use client";

import { useState } from "react";
import Campo from "@/components/checkout/Campo";
import { Button } from "@/components/ui/button";

export default function ContactForm() {
  const [nombre,  setNombre]  = useState("");
  const [email,   setEmail]   = useState("");
  const [mensaje, setMensaje] = useState("");
  // Honeypot — should stay empty. If a bot fills it, we silently drop the
  // request server-side.
  const [website, setWebsite] = useState("");

  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err,    setErr]    = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim() || !mensaje.trim()) {
      setErr("Por favor completá nombre, email y mensaje.");
      return;
    }
    setStatus("sending");
    setErr(null);
    try {
      const res = await fetch("/api/contacto", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ nombre, email, mensaje, website }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "No se pudo enviar el mensaje.");
      }
      setStatus("sent");
      setNombre(""); setEmail(""); setMensaje("");
    } catch (e) {
      setStatus("error");
      setErr(e instanceof Error ? e.message : "Error desconocido.");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="not-prose bg-[#c6dbc0] rounded-[2.25rem] px-6 py-10 text-center">
        <p className="font-display text-2xl font-medium tracking-tight">¡Recibimos tu mensaje!</p>
        <p className="mt-2">Te respondemos a la brevedad al email que dejaste.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="not-prose space-y-4 rounded-[2.25rem] bg-white px-4 py-6 md:p-9">
      {/* Honeypot — visually hidden, ignored by humans, often filled by bots */}
      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}
      >
        <label>
          Si sos humano, dejá este campo vacío
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      <Campo etiqueta="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" required maxLength={120} />
      <Campo etiqueta="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required maxLength={200} />
      <label className="block">
        <span className="block mb-1 px-1 text-sm font-semibold">Mensaje</span>
        <textarea
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          placeholder="Contanos en qué podemos ayudarte"
          required
          rows={6}
          maxLength={3000}
          className="w-full text-base px-4 py-3 rounded-2xl border-2 border-[#22244e]/15 bg-[#faf6e7] text-[#22244e] placeholder:text-[#22244e]/70 outline-none focus-visible:ring-3 focus-visible:ring-[#22244e] resize-y"
        />
      </label>

      {err && (
        <p role="alert" className="text-base font-medium text-[#a3281f]">{err}</p>
      )}

      <Button
        type="submit"
        disabled={status === "sending"}
        className="w-full md:w-auto bg-[#336aea] hover:bg-[#2856c7] text-white font-semibold rounded-full border-0 text-base h-14 px-8"
      >
        {status === "sending" ? "Enviando..." : "Enviar mensaje"}
      </Button>
    </form>
  );
}
