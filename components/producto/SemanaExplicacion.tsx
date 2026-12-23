import { V2_ACTIVO } from "@/lib/iconAssets";
import TableroSemanaPreview from "@/components/customizer/TableroSemanaPreview";

// Qué es / qué no es / cómo se usa el Tablero Semanal. Vive en la página del
// producto (antes era una pantalla previa en el wizard): así "Personalizar"
// arranca directo a personalizar.
const FICHAS: Record<string, string> = {
  cole: "🏫", "almuerzo-casa": "🍽️", "almuerzo-cole": "🥪", futbol: "⚽", arte: "🎨", abuelos: "👵",
  cumple: "🎂", plaza: "🛝", asado: "🍖", iglesia: "⛪", peli: "🍿",
};
const EJEMPLO = [
  ["cole", "almuerzo-casa", "futbol"],
  ["cole", "almuerzo-cole", "arte"],
  ["cole", "almuerzo-casa", "futbol"],
  ["cole", "almuerzo-cole", "abuelos"],
  ["cole", "almuerzo-casa", "cumple"],
  ["plaza", "asado"],
  ["iglesia", "abuelos", "peli"],
].map((dia) => dia.map((id) => ({ id, emoji: FICHAS[id]! })));

const dibujo = (id: string) =>
  V2_ACTIVO ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/icons/v2/sin/${id}.png`} alt="" className="w-[92%] h-[92%] object-contain" />
  ) : null;

export default function SemanaExplicacion() {
  return (
    <section className="bg-white px-6 py-16">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-[220px_1fr] gap-10 md:gap-14 items-start">
          <div className="w-52 mx-auto md:w-full">
            <TableroSemanaPreview nombre="Sofía" color="#a8c8e8" filas={EJEMPLO} dibujo={dibujo} ancho={208} />
            <p className="text-center text-xs text-[#22244e]/50 mt-2">
              Las fichas se pegan y se despegan: cada semana se arma distinta.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#22244e] mb-2">La semana de tu hijo, a la vista</h2>
            <p className="text-[#22244e]/70 leading-relaxed mb-8">
              Un tablero para que sepa qué pasa cada día: cuándo hay cole, cuándo hay fútbol, cuándo va a lo de los
              abuelos. Saber qué viene le da tranquilidad.
            </p>

            <div className="grid md:grid-cols-2 gap-8">
              <Bloque titulo="Qué es">
                <Item ok titulo="Las actividades grandes de cada día">
                  Cole, almuerzo en casa, deporte, visitas, salidas, cumpleaños.
                </Item>
                <Item ok titulo="Armable">
                  Fichas sueltas con velcro. Lo arman juntos y lo cambian cuando cambia la semana.
                </Item>
                <Item ok titulo="Con las actividades de tu familia">
                  Elegís de la lista y agregás las que falten.
                </Item>
              </Bloque>
              <Bloque titulo="Qué no es">
                <Item titulo="No es la rutina paso a paso">
                  Cepillarse, vestirse, ponerse el pijama… para eso está el{" "}
                  <a href="/productos/rutinas" className="text-[#336aea] font-semibold">Tablero de Rutinas</a>. Se complementan.
                </Item>
                <Item titulo="No es un horario">No lleva horas: muestra qué pasa cada día.</Item>
                <Item titulo="No viene armado">No imprimimos una semana fija. Te llegan las fichas para armarla.</Item>
              </Bloque>
            </div>

            <Bloque titulo="Cómo se usa" className="mt-8">
              <div className="grid md:grid-cols-3 gap-4">
                <Paso n={1} titulo="Contás cómo es su semana">Colegio, extras, actividades familiares y ocasionales.</Paso>
                <Paso n={2} titulo="Te llega todo listo">El tablero con su nombre, las fichas recortadas y una bolsita para guardarlas.</Paso>
                <Paso n={3} titulo="Arman la semana juntos">El domingo pegan las fichas de cada día. Cada mañana mueven el cartel HOY.</Paso>
              </div>
            </Bloque>
          </div>
        </div>
      </div>
    </section>
  );
}

function Bloque({ titulo, children, className = "" }: { titulo: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h3 className="text-xs font-bold uppercase tracking-widest text-[#22244e]/50 mb-3">{titulo}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Item({ ok = false, titulo, children }: { ok?: boolean; titulo: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 text-sm">
      <span
        className={`mt-0.5 shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white ${ok ? "bg-[#3f8f5a]" : "bg-[#c0392b]"}`}
      >
        {ok ? "✓" : "✕"}
      </span>
      <span>
        <span className="block font-semibold text-[#22244e]">{titulo}</span>
        <span className="block text-[#22244e]/70 leading-relaxed">{children}</span>
      </span>
    </div>
  );
}

function Paso({ n, titulo, children }: { n: number; titulo: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="shrink-0 w-6 h-6 rounded-full bg-[#22244e] text-white text-xs font-bold flex items-center justify-center">{n}</span>
      <span>
        <span className="block font-semibold text-[#22244e]">{titulo}</span>
        <span className="block text-[#22244e]/70 leading-relaxed">{children}</span>
      </span>
    </div>
  );
}
