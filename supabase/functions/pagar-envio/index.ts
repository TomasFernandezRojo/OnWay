import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

// Se llama cuando el viajero sube la foto de entrega y confirma
// Verifica que todo esté en orden y libera el pago al viajero
Deno.serve(async (req) => {
  // Verificar que el que llama es el viajero del envío
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return new Response("Unauthorized", { status: 401 });

  const { data: { user }, error: authError } = await supabase.auth.getUser(
    authHeader.replace("Bearer ", "")
  );
  if (authError || !user) return new Response("Unauthorized", { status: 401 });

  const { envio_id, foto_entrega_url } = await req.json();

  if (!envio_id || !foto_entrega_url) {
    return new Response("envio_id y foto_entrega_url requeridos", { status: 400 });
  }

  // Obtener el envío
  const { data: envio } = await supabase
    .from("envios")
    .select("*, viajero:viajero_id(id, auth_id, nombre, push_token), remitente:remitente_id(id, push_token)")
    .eq("id", envio_id)
    .single();

  if (!envio) return new Response("Envío no encontrado", { status: 404 });

  // Verificar que el que confirma es el viajero asignado
  if (envio.viajero.auth_id !== user.id) {
    return new Response("Solo el viajero puede confirmar la entrega", { status: 403 });
  }

  // Verificar que el estado es "en_camino"
  if (envio.estado !== "en_camino") {
    return new Response(`Estado inválido: ${envio.estado}`, { status: 400 });
  }

  // Marcar como entregado y guardar foto
  await supabase
    .from("envios")
    .update({
      estado: "entregado",
      foto_entrega_url,
      pago_liberado: true,
    })
    .eq("id", envio_id);

  // Notificar al viajero que el pago viene
  await supabase.from("notificaciones").insert({
    usuario_id: envio.viajero.id,
    titulo: "💸 ¡Pago liberado!",
    cuerpo: `Entrega confirmada. Te transferimos $${envio.ganancia_viajero.toLocaleString()} ahora.`,
    tipo: "pago_liberado",
    envio_id,
  });

  // Notificar al remitente
  await supabase.from("notificaciones").insert({
    usuario_id: envio.remitente.id,
    titulo: "✅ Tu paquete llegó",
    cuerpo: `${envio.viajero.nombre} confirmó la entrega. ¡Todo en orden!`,
    tipo: "paquete_entregado",
    envio_id,
  });

  // Actualizar contador de viajes del viajero
  await supabase.rpc("incrementar_viajes", { usuario_id: envio.viajero.id });

  // Push notifications
  const pushPromises = [envio.viajero, envio.remitente]
    .filter((u: any) => u.push_token)
    .map((u: any) =>
      fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: u.push_token,
          title: u.id === envio.viajero.id ? "💸 ¡Pago liberado!" : "✅ Tu paquete llegó",
          body: u.id === envio.viajero.id
            ? `$${envio.ganancia_viajero.toLocaleString()} en camino a tu cuenta`
            : "La entrega fue confirmada",
          data: { envio_id },
        }),
      })
    );

  await Promise.all(pushPromises);

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});
