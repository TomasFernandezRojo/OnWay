import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

// Esta función se llama cuando se crea un envío nuevo
// Busca viajeros con rutas compatibles y les manda notificación
Deno.serve(async (req) => {
  const { envio_id } = await req.json();

  if (!envio_id) {
    return new Response("envio_id requerido", { status: 400 });
  }

  // Obtener datos del envío
  const { data: envio } = await supabase
    .from("envios")
    .select("*")
    .eq("id", envio_id)
    .eq("estado", "pendiente")
    .single();

  if (!envio) {
    return new Response("Envío no encontrado", { status: 404 });
  }

  // Calcular qué día de la semana es la fecha del envío
  const diasSemana = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const fechaViaje = envio.fecha_viaje ? new Date(envio.fecha_viaje) : new Date();
  const diaEnvio = diasSemana[fechaViaje.getDay()];

  // Buscar viajeros con rutas que matcheen:
  // - origen similar al del envío
  // - destino similar al del envío
  // - el día del envío está en sus días habituales
  // - están verificados
  const { data: rutasCompatibles } = await supabase
    .from("rutas")
    .select(`
      id,
      viajero_id,
      origen,
      destino,
      horario_salida,
      usuarios!inner (
        id,
        nombre,
        push_token,
        verificado,
        activo
      )
    `)
    .eq("activa", true)
    .contains("dias", [diaEnvio])
    .ilike("origen", `%${normalizarCiudad(envio.origen)}%`)
    .ilike("destino", `%${normalizarCiudad(envio.destino)}%`);

  if (!rutasCompatibles?.length) {
    console.log("No hay viajeros disponibles para este envío");
    return new Response(JSON.stringify({ matched: 0 }), { status: 200 });
  }

  // Filtrar solo viajeros verificados y activos
  const viajeros = rutasCompatibles.filter(
    (r: any) => r.usuarios?.verificado && r.usuarios?.activo
  );

  console.log(`Encontrados ${viajeros.length} viajeros compatibles para envío ${envio_id}`);

  // Mandar notificación a cada viajero compatible
  const notifPromises = viajeros.map(async (ruta: any) => {
    const usuario = ruta.usuarios;

    // Insertar en tabla notificaciones
    await supabase.from("notificaciones").insert({
      usuario_id: usuario.id,
      titulo: "📦 Nuevo paquete en tu ruta",
      cuerpo: `${envio.origen} → ${envio.destino} · $${envio.ganancia_viajero.toLocaleString()} para vos`,
      tipo: "paquete_disponible",
      envio_id: envio.id,
    });

    // Push notification si tiene token
    if (usuario.push_token) {
      await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: usuario.push_token,
          title: "📦 Nuevo paquete en tu ruta",
          body: `${envio.origen} → ${envio.destino} · Ganás $${envio.ganancia_viajero.toLocaleString()}`,
          data: { screen: "/(viajero)/home", envio_id: envio.id },
          sound: "default",
        }),
      });
    }
  });

  await Promise.all(notifPromises);

  return new Response(
    JSON.stringify({ matched: viajeros.length }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
});

function normalizarCiudad(ciudad: string): string {
  return ciudad
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quitar tildes
    .trim();
}
