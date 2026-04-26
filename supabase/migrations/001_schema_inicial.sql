-- ============================================================
-- OnWay — Schema inicial
-- ============================================================

-- Extensiones
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis"; -- para distancias geográficas

-- ============================================================
-- TABLA: usuarios
-- ============================================================
CREATE TABLE usuarios (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  nombre           TEXT NOT NULL,
  telefono         TEXT UNIQUE NOT NULL,
  dni              TEXT NOT NULL,
  rol              TEXT NOT NULL CHECK (rol IN ('viajero', 'remitente', 'ambos')),
  verificado       BOOLEAN DEFAULT FALSE,
  dni_foto_url     TEXT,
  push_token       TEXT,                    -- Expo push token para notificaciones
  rating_promedio  NUMERIC(3,2) DEFAULT 0,
  viajes_total     INT DEFAULT 0,
  activo           BOOLEAN DEFAULT TRUE,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;

-- Cada usuario solo puede leer y editar su propio perfil
CREATE POLICY "usuarios_select_own" ON usuarios
  FOR SELECT USING (auth_id = auth.uid());

CREATE POLICY "usuarios_update_own" ON usuarios
  FOR UPDATE USING (auth_id = auth.uid());

-- Para el matching, los viajeros necesitan ver datos básicos del remitente y viceversa
-- Solo nombre y rating (sin teléfono ni DNI)
CREATE POLICY "usuarios_select_publico" ON usuarios
  FOR SELECT USING (TRUE);  -- filtrado a nivel de query, no exponemos DNI ni tel

-- ============================================================
-- TABLA: rutas
-- Ruta habitual del viajero (ej: Pilar → CABA, Lun-Vie 08:00)
-- ============================================================
CREATE TABLE rutas (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  viajero_id      UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  origen          TEXT NOT NULL,
  origen_lat      NUMERIC(10,6),
  origen_lng      NUMERIC(10,6),
  destino         TEXT NOT NULL,
  destino_lat     NUMERIC(10,6),
  destino_lng     NUMERIC(10,6),
  dias            TEXT[] NOT NULL,          -- ['Lun', 'Mar', 'Mié', ...]
  horario_salida  TIME NOT NULL,
  activa          BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE rutas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "rutas_own" ON rutas
  USING (viajero_id = (SELECT id FROM usuarios WHERE auth_id = auth.uid()));

CREATE POLICY "rutas_insert_own" ON rutas
  FOR INSERT WITH CHECK (
    viajero_id = (SELECT id FROM usuarios WHERE auth_id = auth.uid())
  );

-- ============================================================
-- TABLA: envios
-- Un paquete que el remitente quiere enviar
-- ============================================================
CREATE TABLE envios (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  remitente_id        UUID NOT NULL REFERENCES usuarios(id),
  viajero_id          UUID REFERENCES usuarios(id),         -- null hasta que alguien acepta

  -- Ruta del envío
  origen              TEXT NOT NULL,
  origen_lat          NUMERIC(10,6),
  origen_lng          NUMERIC(10,6),
  destino             TEXT NOT NULL,
  destino_lat         NUMERIC(10,6),
  destino_lng         NUMERIC(10,6),

  -- Datos del paquete
  descripcion         TEXT NOT NULL,
  peso_kg             NUMERIC(4,2),
  es_fragil           BOOLEAN DEFAULT FALSE,
  valor_declarado     NUMERIC(10,2) NOT NULL,
  foto_paquete_url    TEXT NOT NULL,          -- obligatoria antes de publicar

  -- Precios (calculados en servidor)
  precio_total        NUMERIC(10,2) NOT NULL,
  comision_onway      NUMERIC(10,2) NOT NULL,
  ganancia_viajero    NUMERIC(10,2) NOT NULL,

  -- Estado del envío
  estado              TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN (
    'pendiente',    -- publicado, esperando viajero
    'aceptado',     -- viajero aceptó, pendiente de pago
    'pagado',       -- pago recibido, en escrow
    'en_retiro',    -- viajero fue a buscar el paquete
    'en_camino',    -- viajero tiene el paquete
    'entregado',    -- entrega confirmada con foto
    'cancelado',
    'disputado'
  )),

  -- Evidencias
  foto_retiro_url     TEXT,                   -- foto al retirar
  foto_entrega_url    TEXT,                   -- foto al entregar (libera el pago)

  -- Pago
  mp_payment_id       TEXT,
  mp_preference_id    TEXT,
  pago_liberado       BOOLEAN DEFAULT FALSE,

  -- Fechas
  fecha_viaje         DATE,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE envios ENABLE ROW LEVEL SECURITY;

-- Remitente ve sus envíos, viajero ve los que aceptó
CREATE POLICY "envios_participantes" ON envios
  FOR SELECT USING (
    remitente_id = (SELECT id FROM usuarios WHERE auth_id = auth.uid())
    OR viajero_id = (SELECT id FROM usuarios WHERE auth_id = auth.uid())
  );

-- Cualquier viajero verificado puede ver envíos pendientes para aceptar
CREATE POLICY "envios_pendientes_viajeros" ON envios
  FOR SELECT USING (estado = 'pendiente');

-- Solo el remitente puede crear un envío
CREATE POLICY "envios_insert_remitente" ON envios
  FOR INSERT WITH CHECK (
    remitente_id = (SELECT id FROM usuarios WHERE auth_id = auth.uid())
  );

-- Actualizaciones solo por participantes (viajero acepta, confirma, etc.)
CREATE POLICY "envios_update_participantes" ON envios
  FOR UPDATE USING (
    remitente_id = (SELECT id FROM usuarios WHERE auth_id = auth.uid())
    OR viajero_id = (SELECT id FROM usuarios WHERE auth_id = auth.uid())
  );

-- ============================================================
-- TABLA: ratings
-- Sistema de reputación bidireccional
-- ============================================================
CREATE TABLE ratings (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  envio_id         UUID NOT NULL REFERENCES envios(id),
  de_usuario_id    UUID NOT NULL REFERENCES usuarios(id),
  para_usuario_id  UUID NOT NULL REFERENCES usuarios(id),
  puntuacion       INT NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
  comentario       TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),

  -- Un usuario solo puede calificar una vez por envío
  UNIQUE (envio_id, de_usuario_id)
);

ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ratings_select" ON ratings
  FOR SELECT USING (TRUE);

CREATE POLICY "ratings_insert_participante" ON ratings
  FOR INSERT WITH CHECK (
    de_usuario_id = (SELECT id FROM usuarios WHERE auth_id = auth.uid())
  );

-- ============================================================
-- TABLA: disputas
-- ============================================================
CREATE TABLE disputas (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  envio_id        UUID NOT NULL REFERENCES envios(id),
  reportado_por   UUID NOT NULL REFERENCES usuarios(id),
  motivo          TEXT NOT NULL,
  descripcion     TEXT,
  evidencia_url   TEXT,
  estado          TEXT DEFAULT 'abierta' CHECK (estado IN ('abierta', 'en_revision', 'resuelta')),
  resolucion      TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE disputas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "disputas_own" ON disputas
  USING (reportado_por = (SELECT id FROM usuarios WHERE auth_id = auth.uid()));

CREATE POLICY "disputas_insert" ON disputas
  FOR INSERT WITH CHECK (
    reportado_por = (SELECT id FROM usuarios WHERE auth_id = auth.uid())
  );

-- ============================================================
-- TABLA: notificaciones
-- Historial de notificaciones enviadas
-- ============================================================
CREATE TABLE notificaciones (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id   UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo       TEXT NOT NULL,
  cuerpo       TEXT NOT NULL,
  tipo         TEXT NOT NULL CHECK (tipo IN (
    'paquete_disponible',
    'paquete_aceptado',
    'pago_recibido',
    'viajero_en_camino',
    'paquete_entregado',
    'nueva_disputa',
    'pago_liberado'
  )),
  envio_id     UUID REFERENCES envios(id),
  leida        BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE notificaciones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notificaciones_own" ON notificaciones
  USING (usuario_id = (SELECT id FROM usuarios WHERE auth_id = auth.uid()));

-- ============================================================
-- FUNCIÓN: calcular precio del envío
-- Input: peso en kg, distancia en km
-- Output: { precio_total, comision_onway, ganancia_viajero }
-- ============================================================
CREATE OR REPLACE FUNCTION calcular_precio(peso NUMERIC, distancia_km NUMERIC)
RETURNS TABLE (precio_total NUMERIC, comision_onway NUMERIC, ganancia_viajero NUMERIC)
LANGUAGE plpgsql AS $$
DECLARE
  base NUMERIC := 1500;
  extra_peso NUMERIC := 200;    -- por kg extra sobre 1kg
  extra_dist NUMERIC := 10;     -- por km extra sobre 30km
  total NUMERIC;
BEGIN
  total := base
    + GREATEST(0, peso - 1) * extra_peso
    + GREATEST(0, distancia_km - 30) * extra_dist;

  precio_total    := total;
  comision_onway  := ROUND(total * 0.33, 0);
  ganancia_viajero := ROUND(total * 0.67, 0);

  RETURN NEXT;
END;
$$;

-- ============================================================
-- FUNCIÓN: actualizar rating promedio del usuario
-- Se llama automáticamente cada vez que se agrega un rating
-- ============================================================
CREATE OR REPLACE FUNCTION actualizar_rating()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  UPDATE usuarios
  SET rating_promedio = (
    SELECT ROUND(AVG(puntuacion)::NUMERIC, 2)
    FROM ratings
    WHERE para_usuario_id = NEW.para_usuario_id
  )
  WHERE id = NEW.para_usuario_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_actualizar_rating
  AFTER INSERT ON ratings
  FOR EACH ROW EXECUTE FUNCTION actualizar_rating();

-- ============================================================
-- FUNCIÓN: updated_at automático
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_usuarios_updated_at
  BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trigger_envios_updated_at
  BEFORE UPDATE ON envios
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
