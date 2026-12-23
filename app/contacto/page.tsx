import type { Metadata } from "next";
import LegalLayout from "@/components/landing/LegalLayout";
import ContactForm from "@/components/landing/ContactForm";
import { Mail } from "lucide-react";

export const metadata: Metadata = {
  title:       "Contacto",
  description: "Contactanos por dudas sobre pedidos, productos o consultas comerciales.",
  alternates:  { canonical: "/contacto" },
};

export default function ContactoPage() {
  return (
    <LegalLayout
      title="Contacto"
      subtitle="Escribinos por consultas sobre pedidos, devoluciones, o cualquier duda comercial."
    >
      <div className="not-prose flex flex-wrap items-center gap-x-2 text-base bg-white rounded-3xl px-5 py-4 mb-6">
        <Mail className="size-5 shrink-0" />
        <span>
          También podés escribirnos directo a
        </span>
        <a
          href="mailto:soporte@minirutina.com"
          className="font-semibold text-[#22244e] hover:text-[#336aea] transition-colors"
        >
          soporte@minirutina.com
        </a>
      </div>
      <ContactForm />
    </LegalLayout>
  );
}
