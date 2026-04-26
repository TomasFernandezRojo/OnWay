export type Rol = "viajero" | "remitente" | "ambos";

export type EstadoEnvio =
  | "pendiente"
  | "aceptado"
  | "pagado"
  | "en_retiro"
  | "en_camino"
  | "entregado"
  | "cancelado"
  | "disputado";

export type TipoNotificacion =
  | "paquete_disponible"
  | "paquete_aceptado"
  | "pago_recibido"
  | "viajero_en_camino"
  | "paquete_entregado"
  | "nueva_disputa"
  | "pago_liberado";

export interface Database {
  public: {
    Tables: {
      usuarios: {
        Row: {
          id: string;
          auth_id: string;
          nombre: string;
          telefono: string;
          dni: string;
          rol: Rol;
          verificado: boolean;
          dni_foto_url: string | null;
          push_token: string | null;
          rating_promedio: number;
          viajes_total: number;
          activo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["usuarios"]["Row"], "id" | "created_at" | "updated_at" | "rating_promedio" | "viajes_total">;
        Update: Partial<Database["public"]["Tables"]["usuarios"]["Insert"]>;
      };

      rutas: {
        Row: {
          id: string;
          viajero_id: string;
          origen: string;
          origen_lat: number | null;
          origen_lng: number | null;
          destino: string;
          destino_lat: number | null;
          destino_lng: number | null;
          dias: string[];
          horario_salida: string;
          activa: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["rutas"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["rutas"]["Insert"]>;
      };

      envios: {
        Row: {
          id: string;
          remitente_id: string;
          viajero_id: string | null;
          origen: string;
          origen_lat: number | null;
          origen_lng: number | null;
          destino: string;
          destino_lat: number | null;
          destino_lng: number | null;
          descripcion: string;
          peso_kg: number | null;
          es_fragil: boolean;
          valor_declarado: number;
          foto_paquete_url: string;
          precio_total: number;
          comision_onway: number;
          ganancia_viajero: number;
          estado: EstadoEnvio;
          foto_retiro_url: string | null;
          foto_entrega_url: string | null;
          mp_payment_id: string | null;
          mp_preference_id: string | null;
          pago_liberado: boolean;
          fecha_viaje: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["envios"]["Row"], "id" | "created_at" | "updated_at" | "estado" | "pago_liberado">;
        Update: Partial<Database["public"]["Tables"]["envios"]["Insert"]>;
      };

      ratings: {
        Row: {
          id: string;
          envio_id: string;
          de_usuario_id: string;
          para_usuario_id: string;
          puntuacion: number;
          comentario: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["ratings"]["Row"], "id" | "created_at">;
        Update: never;
      };

      disputas: {
        Row: {
          id: string;
          envio_id: string;
          reportado_por: string;
          motivo: string;
          descripcion: string | null;
          evidencia_url: string | null;
          estado: "abierta" | "en_revision" | "resuelta";
          resolucion: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["disputas"]["Row"], "id" | "created_at" | "estado">;
        Update: Partial<Pick<Database["public"]["Tables"]["disputas"]["Row"], "estado" | "resolucion">>;
      };

      notificaciones: {
        Row: {
          id: string;
          usuario_id: string;
          titulo: string;
          cuerpo: string;
          tipo: TipoNotificacion;
          envio_id: string | null;
          leida: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["notificaciones"]["Row"], "id" | "created_at" | "leida">;
        Update: Pick<Database["public"]["Tables"]["notificaciones"]["Row"], "leida">;
      };
    };
  };
}
