//El chat bot responde despues de que el cliente haya enviado un mensaje
import { WhatsAppClient } from '@kapso/whatsapp-cloud-api';

const client = new WhatsAppClient({
    baseUrl: 'https://api.kapso.ai/meta/whatsapp',
    kapsoApiKey: process.env.KAPSO_API_KEY!
});

export async function sendMessage() {
    await client.messages.sendText({
        phoneNumberId: `${process.env.PHONE_NUMBER_ID}`,
        to: `${process.env.numerito}`,
        body: 'Order confirmed! 📦'
    });
}
