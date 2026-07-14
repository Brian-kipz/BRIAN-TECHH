# WhatsApp AI Chatbot

A complete AI-powered chatbot for WhatsApp with comprehensive command support, order tracking, customer support, and natural language processing.

## Features

✅ **Complete Command System**
- /start - Start conversation
- /help - View all commands
- /menu - Main menu
- /services - List services
- /info - Business information
- /order - Place orders
- /track - Track orders
- /contact - Contact information
- /faq - Frequently asked questions
- /support - Customer support
- /prices - View pricing

✅ **AI Integration**
- OpenAI GPT integration for natural conversations
- Dialogflow support for advanced NLP
- Fallback responses for unknown queries

✅ **Database Support**
- Order management and tracking
- Customer information storage
- Conversation history

✅ **Multiple Integration Options**
- Twilio WhatsApp API
- Meta WhatsApp Cloud API
- Gupshup
- WATI

## Installation

### Option 1: Node.js (Recommended)

```bash
cd whatsapp-chatbot-nodejs
npm install
cp .env.example .env
# Edit .env with your credentials
node app.js
```

### Option 2: Python

```bash
cd whatsapp-chatbot-python
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your credentials
python app.py
```

## Configuration

### Environment Variables (.env)

```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+1XXXXX

# WhatsApp Cloud API
WHATSAPP_TOKEN=your_token
WHATSAPP_PHONE_ID=your_phone_id
WHATSAPP_BUSINESS_ID=your_business_id

# AI Integration
OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-3.5-turbo

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=whatsapp_bot

# Server
PORT=3000
WEBHOOK_URL=https://yourdomain.com/webhook
```

## Deployment

### Heroku

```bash
heroku create your-whatsapp-bot
git push heroku whatsapp-ai-chatbot:main
heroku config:set TWILIO_ACCOUNT_SID=xxx
```

### Docker

```bash
docker build -t whatsapp-chatbot .
docker run -e PORT=8080 whatsapp-chatbot
```

### AWS Lambda

See deployment guide in `/docs/deployment-aws.md`

## API Endpoints

### Webhook

```
POST /webhook
```

Receives incoming WhatsApp messages

### Status

```
GET /status
```

Returns bot status and health check

### Orders

```
GET /orders/:id
POST /orders
```

Manage orders

## Commands Reference

### User Commands

| Command | Description | Example |
|---------|-------------|----------|
| /start | Start conversation | /start |
| /help | Show all commands | /help |
| /menu | Show main menu | /menu |
| /services | List services | /services |
| /info | Company information | /info |
| /order | Place an order | /order |
| /track | Track order | /track ORD-12345 |
| /contact | Get contact info | /contact |
| /faq | FAQ | /faq |
| /support | Get support | /support |
| /prices | View pricing | /prices |

### Admin Commands (via admin panel)

| Command | Description |
|---------|-------------|
| /broadcast | Send broadcast message |
| /analytics | View analytics |
| /export | Export conversation logs |
| /backup | Backup database |

## Architecture

```
whatsapp-chatbot/
├── nodejs/
│   ├── app.js
│   ├── commands/
│   ├── handlers/
│   ├── database/
│   └── utils/
├── python/
│   ├── app.py
│   ├── commands/
│   ├── handlers/
│   └── utils/
├── database/
│   └── schema.sql
├── docs/
│   ├── deployment.md
│   ├── integration.md
│   └── api.md
└── tests/
    ├── test_commands.js
    └── test_integration.py
```

## Testing

```bash
# Node.js
npm test

# Python
pytest tests/
```

## Troubleshooting

### Bot not responding
1. Check webhook URL is accessible
2. Verify API credentials
3. Check server logs
4. Ensure phone number is verified

### Commands not working
1. Check command syntax
2. Verify database connection
3. Check AI API keys

## Support

- 📧 Email: support@yoursite.com
- 💬 WhatsApp: Contact number
- 🌐 Website: yoursite.com

## License

MIT License - See LICENSE file

## Contributing

Pull requests are welcome!

---

**Created by:** Brian-kipz  
**Last Updated:** 2026-07-14
