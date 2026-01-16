// * 👉 Runtime / corazón del sistema
/**
 * Este archivo:
    vive siempre activo
    recibe TODOS los eventos
    valida seguridad
    procesa lógica

    EN CONCLUSIÓN:
    (1) Ejecutas registerKapsoWebhook.ts (una vez)
        ↓
    Kapso guarda config
        ↓
    (2) Usuario escribe por WhatsApp
        ↓
    Kapso POST → /api/webhooks/whatsapp
        ↓
    (3) Tu backend valida firma
        ↓
    (4) Procesas evento (bot, CRM, IA, etc)

 */
import { NextResponse } from "next/server";
import { verifyWebhook } from "@/../verifyHook";
import { sendMessage } from "@/app/services/Enviar";

//Aqui se envían los webhooks que llegan de Kapso
export async function POST(req: Request) {

    // 🔐 Firma del webhook (sirve para verificar que Kapso es quien envía)
    // Ejemplo: "bb1ff952d60e92a4dc4b9284..."
    const signature = req.headers.get("x-webhook-signature");

    // 🏷️ Tipo de evento enviado por Kapso
    // Ejemplo: "whatsapp.message.received"
    const event = req.headers.get("x-webhook-event");

    // 📦 Cuerpo crudo del request (string)
    // Ejemplo: '{"message": {...}, "conversation": {...}}'
    const rawBody = await req.text();

    // 📦 Payload parseado a JSON
    // Si no hay body → null
    const payload = rawBody ? JSON.parse(rawBody) : null;

    // 🩺 Caso especial: ping / test / health check
    // Kapso a veces manda requests sin firma o sin payload
    if (!signature || !payload) {
        console.log("Ping / health check recibido");
        return NextResponse.json({ ok: true });
    }

    // 🔑 Secreto compartido entre Kapso y tu backend
    // Se usa para validar la firma
    const secret = process.env.KAPSO_WEBHOOK_SECRET!;

    // ✅ Verificación criptográfica del webhook
    // Devuelve true si el payload no fue modificado
    const isValid = verifyWebhook(payload, signature, secret);

    // 🚫 Si la firma no coincide, ignoramos el webhook
    // (pero respondemos 200 para que Kapso no reintente)
    if (!isValid) {
        console.warn("Firma inválida");
        return NextResponse.json({ ok: true });
    }

    // 🎯 Desde aquí: webhook REAL y confiable
    console.log("Event:", event);
    console.log("Payload:", payload);

    // 📩 Ejemplo: mensaje entrante de WhatsApp
    if (event === "whatsapp.message.received") {

        // Texto del mensaje
        // Ejemplo: "Hola"
        const text = payload.message?.text?.body;

        // Número del remitente
        // Ejemplo: "51998....."
        const from = payload.message?.from;

        console.log("Mensaje recibido:", text);
        console.log("De:", from);

        // Aquí puedes agregar la lógica de tu bot, CRM, IA, etc.
        // Por ejemplo, responder automáticamente
        sendMessage();
    }

    // ✅ Siempre responder 200 OK a Kapso
    return NextResponse.json({ ok: true });
}
