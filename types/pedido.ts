import type { Personaje } from "@/lib/personaje";
import type { Atribucion } from "@/lib/atribucion";

export type EstadoPedido =
  | "pendiente"      // creado, esperando confirmación de pago
  | "pagado"         // pago confirmado, listo para mandar a imprenta
  | "en_produccion"  // enviado a imprenta
  | "enviado"        // despachado al cliente
  | "entregado";     // confirmado en mano del cliente
export type TipoEntrega = "digital" | "fisico";
export type ProductoTipo = "rutinas" | "recompensas" | "semana";

export interface PedidoItem {
  id:              string;
  pedido_id:       string;
  producto:        ProductoTipo;
  nombre_nino:     string;
  color_acento:    string;
  personalizacion: PersonalizacionRutinas | PersonalizacionRecompensas | PersonalizacionSemana;
  tipo_entrega:    TipoEntrega;
  precio_pyg:      number;
  orden:           number;
  created_at:      string;
}

export interface Pedido {
  id: string;
  created_at: string;
  producto: ProductoTipo;
  nombre_nino: string;
  color_acento: string;
  personalizacion: PersonalizacionRutinas | PersonalizacionRecompensas | PersonalizacionSemana;
  tipo_entrega: TipoEntrega;
  contacto: string;
  direccion?: string | null;
  estado: EstadoPedido;
  archivo_url?: string | null;
  // Payment snapshots (set by the payment webhook when captured).
  // Null on manual / WhatsApp pedidos.
  metodo_pago?:              string | null;   // 'dlocal' | 'stripe' | 'manual'
  dlocal_payment_id?:        string | null;
  stripe_session_id?:        string | null;
  stripe_payment_intent_id?: string | null;
  tipo_cambio_usado?:        number | null;
  moneda_pago?:              string | null;
  // Delivery snapshot
  costo_envio?:              number | null;
  envio_zona?:               string | null;
  envio_calle?:              string | null;
  envio_numero?:             string | null;
  envio_referencia?:         string | null;
  // Datos de facturación (opcionales)
  ruc?:                      string | null;
  razon_social?:             string | null;
  // Factura subida por el admin (path en Supabase Storage, no URL — las
  // signed URLs expiran, así que se regeneran al vuelo cuando hacen falta).
  factura_path?:             string | null;
  factura_enviada_at?:       string | null;
  // De dónde vino quien compró: primer y último contacto (UTMs, referrer).
  // Lo llena el checkout; null en pedidos previos o manuales. Ver lib/atribucion.ts.
  atribucion?:               Atribucion | null;
}

export interface PersonalizacionRutinas {
  manana: string[];
  siesta: string[];
  noche: string[];
  /** Pelo, ropa y accesorios del personaje (set nuevo de ilustraciones). */
  personaje?: Personaje;
}

export interface PersonalizacionRecompensas {
  /** 5 o 10. El 20 dejó de venderse, pero hay pedidos viejos que lo tienen. */
  cantidad: 5 | 10 | 20;
  genero?: "nino" | "nina";
  // Legacy fields kept optional for backward compatibility with old pedidos.
  pasos?: number;
  recompensa?: string;
  sticker?: string;
  /** Cómo es el nene o la nena que festeja en la meta. */
  personaje?: Personaje;
}

// Tablero semanal ("La semana de…"): el tablero se imprime vacío y las
// actividades van como fichas sueltas con velcro. `dias` solo sirve para
// calcular cuántas fichas mandar (una por día); no fija dónde se pegan.
export type GrupoSemana = "fijas" | "extras" | "familia" | "ocasionales";

export interface FichaSemana {
  id:       string;          // id del catálogo, o "mia-…" si la creó la familia
  nombre:   string;
  emoji:    string;          // provisorio hasta tener ilustración
  grupo:    GrupoSemana;
  dias:     number[];        // 0 = lunes … 6 = domingo; vacío en ocasionales
  cantidad: number;          // fichas a imprimir (= dias.length, o 1)
  creada?:  boolean;         // true si no está en el catálogo
}

export interface PersonalizacionSemana {
  genero?: "nino" | "nina";
  personaje?: Personaje;
  fichas:  FichaSemana[];
  idioma?: string;
}

export interface Database {
  public: {
    Tables: {
      pedidos: {
        Row: Pedido;
        Insert: Omit<Pedido, "id" | "created_at">;
        Update: Partial<Omit<Pedido, "id" | "created_at">>;
      };
    };
  };
}
