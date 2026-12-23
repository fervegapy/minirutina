"use client";
import { useEffect, useState } from "react";
import { getMonedaClient } from "@/lib/mercado";

/** Para páginas iguales en todos los países (contacto, términos): esconde lo
 *  que solo se vende en Paraguay a quien compra en otra moneda. */
export default function SoloParaguay({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => setVisible(getMonedaClient() === "PYG"), []);
  return visible ? <>{children}</> : null;
}
