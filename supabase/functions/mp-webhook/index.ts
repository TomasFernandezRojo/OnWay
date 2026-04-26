import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createHmac } from "https://deno.land/std/crypto/mod.ts";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")! // service role para bypasear RLS desde el servidor
);

Deno.serve(async (req) => {
  // Solo aceptar POST
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const body = await req.text();

  // Verificar firma de MercadoPago antes de procesar NADA
  const xSignature = req.headers.get("x-signature") ?? "";
  const xRequestId = req.headers.get("x-request-id") ?? "";
  const url = new URL(req.url);
  const dataId = url.searchParams.get("data.id") ?? "";

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${xSignature.split(",")[0]?.split("=")[1] ?? ""};`;

  const secret = Deno.env.get("MP_WEBHOOK_SECRET")!;
  const hmac = createHmac("sha256", new TextEncoder().encode(secret));
  hmac.update(new TextEncoder().encode(manifest));
  const hash = Array.from(new Uint8Array(await hmac.digest()))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  const signaturePart = xSignature.split(",").find((p) => p.startsWith("v1="));
  const receivedHash = signaturePart?.split("=")[1] ?? "";

  if (hash !== receivedHash) {
    console.error("Firma inválida en webhook MP");
    return new Response("Unauthorized", { status: 401 });
  }

  // Procesar el evento
  const event = JSON.parse(body);

  if (event.type === "payment" && event.action === "payment.updated") {
    await procesarPago(event.data.id);
  }

  return new Response("OK", { status: 200 });
});

async function procesarPago(mpPaymentId: string) {
  // Buscar el envío correspondiente
  const { data: envio, error } = await supabase
    .from("envios")
    .select("id, estado, ganancia_viajero, viajero_id, remitente_id")
    .eq("mp_payment_id", mpPaymentId)
    .single();

  if (error || !envio) {
    console.error("Envío no encontrado para payment_id:", mpPaymentId);
    return;
  }

  // Consultar estado real del pago en MP API
  const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${mpPaymentId}`, {
    headers: { Authorization: `Bearer ${Deno.env.get("MP_ACCESS_TOKEN")}` },
  });
  const pago = await mpRes.json();

  if (pago.status === "approved" && envio.estado === "aceptado") {
    // Marcar como pagado y fondos en escrow
    await supabase
      .from("envios")
      .update({ estado: "pagado" })
      .eq("id", envio.id);

    // Notificar al viajero
    await notificar(envio.viajero_id, {
      titulo: "💰 Pago recibido",
      cuerpo: "El remitente pagó. Ya podés ir a buscar el paquete.",
      tipo: "pago_recibido",
      envio_id: envio.id,
    });

    // Notificar al remitente
    await notificar(envio.remitente_id, {
      titulo: "✅ Pago confirmado",
      cuerpo: "Tu pago fue procesado. El viajero irá a buscar el paquete.",
      tipo: "pago_recibido",
      envio_id: envio.id,
    });
  }
}

async function notificar(usuarioId: string, data: {
  titulo: string;
  cuerpo: string;
  tipo: string;
  envio_id: string;
}) {
  await supabase.from("notificaciones").insert({
    usuario_id: usuarioId,
    ...data,
  });

  // Obtener push token del usuario
  const { data: usuario } = await supabase
    .from("usuarios")
    .select("push_token")
    .eq("id", usuarioId)
    .single();

  if (usuario?.push_token) {
    await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: usuario.push_token,
        title: data.titulo,
        body: data.cuerpo,
        data: { envio_id: data.envio_id },
      }),
    });
  }
}
