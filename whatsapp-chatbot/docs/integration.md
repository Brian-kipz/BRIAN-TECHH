# WhatsApp Integration Guide

## Table of Contents
1. [Twilio Setup](#twilio-setup)
2. [WhatsApp Cloud API Setup](#whatsapp-cloud-api-setup)
3. [Webhook Configuration](#webhook-configuration)
4. [Testing](#testing)

---

## Twilio Setup

### Step 1: Create Twilio Account
1. Go to [twilio.com](https://www.twilio.com)
2. Sign up for a free account
3. Get your Account SID and Auth Token from the dashboard

### Step 2: Enable WhatsApp
1. Navigate to Messaging → WhatsApp → Sandbox
2. Save your WhatsApp number (e.g., whatsapp:+1XXXXX)
3. To send messages to your own number, reply with: `join <code>`

### Step 3: Configure Webhook
1. Go to WhatsApp Sandbox settings
2. Under "When a message comes in", set webhook URL:
   ```
   https://yourdomain.com/webhook
   ```
3. Set HTTP method to POST
4. Save

### Step 4: Update .env
```env
API_PROVIDER=twilio
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+1XXXXX
WEBHOOK_URL=https://yourdomain.com
```

### Step 5: Test
```bash
# Send test message to your WhatsApp bot number
# Should receive automated response
```

---

## WhatsApp Cloud API Setup

### Step 1: Meta Business Account
1. Go to [Meta Business Suite](https://business.facebook.com)
2. Set up your business account
3. Verify your phone number

### Step 2: Create WhatsApp Business App
1. Go to Developers → My Apps
2. Create new app
3. Select "Business" as app type
4. Add WhatsApp product

### Step 3: Get Credentials
1. Phone Number ID: Found in WhatsApp Manager → API Setup
2. Business Account ID: Found in Account → Account Details
3. Access Token: Generate from Developers → System User

### Step 4: Configure Webhook
1. In WhatsApp Manager, go to Configuration
2. Set Webhook URL:
   ```
   https://yourdomain.com/webhook
   ```
3. Set Verify Token (any value you choose)
4. Subscribe to messages webhook

### Step 5: Update .env
```env
API_PROVIDER=cloud_api
WHATSAPP_TOKEN=your_access_token
WHATSAPP_PHONE_ID=your_phone_id
WHATSAPP_BUSINESS_ID=your_business_id
WEBHOOK_URL=https://yourdomain.com
```

### Step 6: Test
```bash
# Send message to your WhatsApp number
# Bot should respond within seconds
```

---

## Webhook Configuration

### Twilio Webhook Format
```json
{
  "MessageSid": "SMe...",
  "From": "whatsapp:+1234567890",
  "To": "whatsapp:+1555555555",
  "Body": "User message",
  "MediaUrl0": "..."
}
```

### Cloud API Webhook Format
```json
{
  "entry": [
    {
      "changes": [
        {
          "value": {
            "messages": [
              {
                "from": "1234567890",
                "text": {
                  "body": "User message"
                }
              }
            ]
          }
        }
      ]
    }
  ]
}
```

---

## Testing

### Local Testing with ngrok

1. Install ngrok:
   ```bash
   brew install ngrok  # macOS
   # or download from ngrok.com
   ```

2. Start your local server:
   ```bash
   npm run dev  # Node.js
   # or
   python app.py  # Python
   ```

3. In another terminal, start ngrok:
   ```bash
   ngrok http 3000  # for Node.js port 3000
   # or
   ngrok http 5000  # for Python port 5000
   ```

4. Copy the https URL (e.g., https://abc123.ngrok.io)

5. Update Twilio/Meta webhook to:
   ```
   https://abc123.ngrok.io/webhook
   ```

6. Send test message from WhatsApp:
   ```
   /start
   /help
   /menu
   ```

### Production Testing

1. Deploy to production server (Heroku, AWS, etc.)
2. Update webhook URL to production domain
3. Send test messages
4. Check server logs:
   ```bash
   # Node.js
   tail -f logs/app.log
   
   # Python
   tail -f logs/app.log
   ```

### Common Issues

**Issue: Bot not receiving messages**
- Check webhook URL is publicly accessible
- Verify API credentials are correct
- Check server logs for errors
- Ensure phone number is registered

**Issue: Messages not sending**
- Verify account has sufficient balance (Twilio)
- Check error logs for API errors
- Ensure phone number format is correct

**Issue: Webhook timeout**
- Reduce response time in handlers
- Implement async processing for heavy tasks
- Use background jobs for long-running operations

---

## Webhook Verification

### For Twilio
```bash
# Test webhook
curl -X POST https://yourdomain.com/webhook \
  -d 'Body=test&From=whatsapp:+1234567890' \
  -H 'Content-Type: application/x-www-form-urlencoded'
```

### For Cloud API
```bash
# Test webhook
curl -X POST https://yourdomain.com/webhook \
  -H 'Content-Type: application/json' \
  -d '{
    "entry": [{
      "changes": [{
        "value": {
          "messages": [{
            "from": "1234567890",
            "text": {"body": "test"}
          }]
        }
      }]
    }]
  }'
```
