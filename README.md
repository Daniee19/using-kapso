# Kapso WhatsApp Integration

This project integrates WhatsApp messaging using Kapso's Cloud API.

## How It Works

```
┌─────────────────────────────────────────────────────────────────┐
│                         FLOW DIAGRAM                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. SETUP (one-time)                                            │
│     RegisterKapsoWebhook.ts ──► Kapso saves your config         │
│                                                                 │
│  2. RECEIVE (incoming messages)                                 │
│     User sends WhatsApp ──► Kapso ──► /api/webhooks/whatsapp    │
│                                                                 │
│  3. RESPOND (outgoing messages)                                 │
│     Your server ──► Enviar.tsx ──► Kapso ──► User's WhatsApp    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Part 1: Initial Setup

**File:** `src/app/scripts/RegisterKapsoWebhook.ts`

This script registers your webhook with Kapso. Run it **once** to tell Kapso:
- Where to send events (your URL)
- What events you want (e.g., incoming messages)
- Your secret key (for security)

### When to Run This Script

| Scenario | Run Again? |
|----------|------------|
| First time setup | Yes |
| Changed `WEBHOOK_URL` | Yes |
| Changed `KAPSO_WEBHOOK_SECRET` | Yes |
| Moving from localhost to production | Yes |
| Already receiving events | No |

### How to Run

```bash
npx ts-node src/app/scripts/RegisterKapsoWebhook.ts
```

### What It Does

```typescript
// Sends your config to Kapso
fetch('https://api.kapso.ai/platform/v1/whatsapp/phone_numbers/{ID}/webhooks', {
    method: 'POST',
    body: {
        url: 'https://your-app.com/api/webhooks/whatsapp',  // Your endpoint
        events: ['whatsapp.message.received'],              // Events to receive
        secret_key: 'your-secret'                           // For verification
    }
});
```

After running, Kapso knows where to send WhatsApp events.

---

## Part 2: Webhook Handler (Core)

**File:** `src/app/api/webhooks/whatsapp/route.ts`

This is your main endpoint that receives all WhatsApp events from Kapso.

### Request Flow

```
Kapso sends POST request
        │
        ▼
┌───────────────────┐
│ Extract headers   │  ← x-webhook-signature, x-webhook-event
└────────┬──────────┘
         │
         ▼
┌───────────────────┐
│ Health check?     │  ← No signature/payload = ping
└────────┬──────────┘
         │ No
         ▼
┌───────────────────┐
│ Verify signature  │  ← Is this really from Kapso?
└────────┬──────────┘
         │ Valid
         ▼
┌───────────────────┐
│ Process event     │  ← Handle the message
└───────────────────┘
```

### Key Headers

| Header | Description | Example |
|--------|-------------|---------|
| `x-webhook-signature` | Security hash to verify sender | `bb1ff952d60e92a4dc4b9284...` |
| `x-webhook-event` | Type of event | `whatsapp.message.received` |

### Example: Incoming Message

When someone sends "Hello" to your WhatsApp:

```typescript
// Kapso sends this payload:
{
    "message": {
        "from": "5199812345678",
        "text": {
            "body": "Hello"
        }
    }
}

// Your code extracts:
const text = payload.message?.text?.body;  // "Hello"
const from = payload.message?.from;        // "5199812345678"
```

### Security: Signature Verification

```typescript
// 1. Kapso signs the payload with your secret
// 2. You verify it matches
const isValid = verifyWebhook(payload, signature, secret);

if (!isValid) {
    // Someone is trying to fake a webhook!
    console.warn("Invalid signature");
    return;
}

// Safe to process
```

### Why Always Return 200?

```typescript
return NextResponse.json({ ok: true });
```

Even for invalid signatures, we return 200. Why?
- Returning errors makes Kapso retry
- Retries waste resources
- Invalid requests should be silently ignored

---

## Part 3: Sending Messages (Response)

**File:** `src/app/services/Enviar.tsx`

This service allows your bot to **respond** to users via WhatsApp.

### How It Works

```
┌──────────────┐      ┌─────────────┐      ┌──────────────┐
│  Your Code   │ ──►  │   Kapso     │ ──►  │  User's      │
│  (Enviar.tsx)│      │   API       │      │  WhatsApp    │
└──────────────┘      └─────────────┘      └──────────────┘
```

### The WhatsApp Client

```typescript
import { WhatsAppClient } from '@kapso/whatsapp-cloud-api';

// Create a client instance
const client = new WhatsAppClient({
    baseUrl: 'https://api.kapso.ai/meta/whatsapp',  // Kapso's proxy API
    kapsoApiKey: process.env.KAPSO_API_KEY!         // Your API key
});
```

### Sending a Text Message

```typescript
export async function sendMessage() {
    await client.messages.sendText({
        phoneNumberId: process.env.PHONE_NUMBER_ID,  // Your WhatsApp number
        to: process.env.numerito,                    // Recipient's phone number (from .env)
        body: 'Order confirmed!'                     // Message text
    });
}
```

### Example: Auto-Reply Bot

Combine with the webhook handler to create an auto-reply:

```typescript
// In route.ts - when a message is received:
if (event === "whatsapp.message.received") {
    const from = payload.message?.from;
    const text = payload.message?.text?.body;

    // Send automatic reply
    await client.messages.sendText({
        phoneNumberId: process.env.PHONE_NUMBER_ID,
        to: from,                           // Reply to sender
        body: `Thanks! We received: "${text}"`
    });
}
```

### Complete Flow Example

```
1. User sends "Hello" to your WhatsApp number
        │
        ▼
2. Kapso receives it and forwards to your webhook
        │
        ▼
3. Your route.ts processes the message
        │
        ▼
4. You call sendMessage() from Enviar.tsx
        │
        ▼
5. Kapso sends your reply to the user
        │
        ▼
6. User receives "Thanks! We received: Hello"
```

---

## Environment Variables

Create a `.env` file:

```env
KAPSO_API_KEY=your_api_key
KAPSO_CONFIG_ID=your_config_id
KAPSO_WEBHOOK_SECRET=your_secret_key
WEBHOOK_URL=https://your-domain.com/api/webhooks/whatsapp
PHONE_NUMBER_ID=your_phone_number_id
numerito=5199812345678   # Recipient phone number for sending messages
```

---

## Quick Start

1. **Set up environment variables** in `.env`

2. **Register webhook** (one time):
   ```bash
   npx ts-node src/app/scripts/RegisterKapsoWebhook.ts
   ```

3. **Start the server**:
   ```bash
   npm run dev
   ```

4. **Send a WhatsApp message** to your number and check the console!

---

## Common Issues

| Problem | Solution |
|---------|----------|
| Not receiving webhooks | Run `RegisterKapsoWebhook.ts` again |
| "Invalid signature" warnings | Check `KAPSO_WEBHOOK_SECRET` matches |
| Localhost not working | Use ngrok or similar for public URL |

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── webhooks/
│   │       └── whatsapp/
│   │           └── route.ts    ← Receives webhooks (CORE)
│   ├── scripts/
│   │   └── RegisterKapsoWebhook.ts  ← One-time setup
│   └── services/
│       └── Enviar.tsx          ← Send/respond messages to users
```
