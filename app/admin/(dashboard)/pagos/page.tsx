import type { DlocalConfigRow } from "@/lib/dlocal-config";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import PagosView from "@/components/admin/PagosView";

export const dynamic = "force-dynamic";

export default async function PagosPage() {
  // Se lee con la sesión de quien entra, no con el service role: la base solo
  // le da esta fila a la cuenta titular. El resto del equipo no recibe las claves.
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("dlocal_config").select("*").eq("id", 1).maybeSingle();
  const cfg = data as DlocalConfigRow | null;

  if (!cfg) {
    return (
      <div className="max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Pagos · dLocal Go
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Solo la cuenta titular puede ver y cambiar las claves de pago.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Pagos · dLocal Go
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Credenciales y modo del checkout. Los cambios se aplican al
          instante — no hace falta redeploy ni tocar Vercel.
        </p>
      </header>
      <PagosView cfg={cfg} />
    </div>
  );
}
