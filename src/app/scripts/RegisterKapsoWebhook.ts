/**
 * 
 * *👉 Setup / configuración inicial (ONE-TIME)
 * (1) Ejecutas registerKapsoWebhook.ts UNA VEZ
        ↓
    Kapso guarda:
    - tu URL
    - eventos
    - secret_key
            ↓
    (2) Alguien escribe por WhatsApp
            ↓
    Kapso → POST → /api/webhooks/whatsapp
            ↓
    (3) Tu handler valida y procesa


    Kapso:
    ❌ no sabe tu URL
    ❌ no envía webhooks
    ❌ no firma nada
    ❌ tu endpoint nunca se entera

    Si ya te están llegando eventos, entonces:
    ✅ ya fue ejecutado correctamente
    ❌ NO necesitas volver a ejecutarlo
    ✅ Cuándo SÍ volver a ejecutarlo

    Ejecuta otra vez registerKapsoWebhook.ts solo si:

    cambias WEBHOOK_URL
    cambias KAPSO_WEBHOOK_SECRET
    cambias los events
    registras otro phone_number_id
    mueves de local → producción
 */

// scripts/registerKapsoWebhook.ts
async function main() {
    await fetch(`https://api.kapso.ai/platform/v1/whatsapp/phone_numbers/${process.env.PHONE_NUMBER_ID}/webhooks`, {
        method: 'POST',
        headers: {
            'X-API-Key': process.env.KAPSO_API_KEY!,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            whatsapp_webhook: {
                whatsapp_config_id: process.env.KAPSO_CONFIG_ID!,
                url: process.env.WEBHOOK_URL!,
                events: ['whatsapp.message.received'], //El backend escuchará este evento
                secret_key: process.env.KAPSO_WEBHOOK_SECRET!
            }
        })
    });

    console.log('Webhook registrado');
}
main().catch(console.error);