# WhatsApp Chatbot Commands Reference

## User Commands

### Getting Started

#### `/start`
Starts the conversation with the bot.
```
User: /start
Bot: 👋 Welcome! I'm your AI Assistant.
     Type /help to see all commands.
     How can I assist you today?
```

#### `/help`
Shows all available commands.
```
User: /help
Bot: 📋 **AVAILABLE COMMANDS:**
     /start - Start conversation
     /menu - View main menu
     ... (all commands listed)
```

### Navigation

#### `/menu`
Displays the main menu with all options.
```
User: /menu
Bot: 🏠 **MAIN MENU**
     1️⃣ Services - /services
     2️⃣ Place Order - /order
     ... (all menu items)
```

### Business Information

#### `/info`
Provides company information.
```
User: /info
Bot: ℹ️ **ABOUT US**
     🏢 Company: Your Business Name
     📍 Location: Your Address
     ⏰ Hours: 9 AM - 6 PM (Mon-Fri)
     ...
```

#### `/contact`
Shows contact information.
```
User: /contact
Bot: 📞 **CONTACT US**
     📱 WhatsApp: +1-XXX-XXX-XXXX
     📧 Email: support@yoursite.com
     ...
```

### Services & Products

#### `/services`
Lists all available services.
```
User: /services
Bot: 🛍️ **OUR SERVICES**
     ✅ Service 1 - Premium Support - $9.99/month
     ✅ Service 2 - Standard Plan - $19.99/month
     ...
```

#### `/prices`
Displays pricing information.
```
User: /prices
Bot: 💰 **PRICING**
     📦 Basic Plan: $9.99/month
     🎯 Pro Plan: $29.99/month
     🚀 Enterprise: Custom quote
     ...
```

### Orders

#### `/order`
Initiates the order placement process.
```
User: /order
Bot: 🛒 **START AN ORDER**
     Please tell me:
     1️⃣ What service/product do you want?
     2️⃣ Quantity?
     3️⃣ Delivery address?
```

#### `/track`
Shows order tracking instructions.
```
User: /track
Bot: 📦 **TRACK YOUR ORDER**
     Please provide your Order ID (e.g., ORD-12345)
     You can find it in your confirmation email.
```

#### `/track <ORDER_ID>`
Tracks a specific order.
```
User: /track ORD-12345
Bot: 📦 **ORDER STATUS**
     Order ID: ORD-12345
     Status: shipped
     Service: Premium Support
     Quantity: 1
     ⏳ Estimated Delivery: 5-7 business days
```

### Customer Support

#### `/faq`
Displays frequently asked questions.
```
User: /faq
Bot: ❓ **FREQUENTLY ASKED QUESTIONS**
     Q1: What's your return policy?
     → 30-day money-back guarantee
     ...
```

#### `/support`
Provides customer support options.
```
User: /support
Bot: 🆘 **CUSTOMER SUPPORT**
     📞 Call: +1-XXX-XXX-XXXX
     📧 Email: support@yoursite.com
     💬 Live Agent: Type 'agent' or 'connect me'
     ...
```

### Natural Language

The bot also supports natural language queries:
```
User: What are your business hours?
Bot: [AI-generated response based on business info]

User: Can I return an item?
Bot: [AI-generated response about return policy]

User: Tell me about your services
Bot: [AI-generated response about services]
```

---

## Admin Commands (Future Enhancement)

### Analytics & Reporting

#### `/analytics`
View chatbot analytics and statistics.

#### `/export`
Export conversation logs and data.

#### `/backup`
Manually backup database.

### Broadcasting

#### `/broadcast <message>`
Send broadcast message to all users.

#### `/send <phone> <message>`
Send direct message to specific user.

---

## Command Response Examples

### FAQ Command Details

```
User: /faq

Bot Response:
❓ **FREQUENTLY ASKED QUESTIONS**

Q1: What's your return policy?
→ 30-day money-back guarantee

Q2: Do you offer free shipping?
→ Yes, on orders over $50

Q3: How long is delivery?
→ 5-7 business days

Q4: Do you take custom orders?
→ Yes! Contact support@yoursite.com

Reply with Q1, Q2, Q3, or Q4 for more details
```

### Services with Selection

```
User: /services

Bot Response:
🛍️ **OUR SERVICES**

✅ Service 1 - Premium Support - $9.99/month
✅ Service 2 - Standard Plan - $19.99/month
✅ Service 3 - Pro Package - $49.99/month
✅ Service 4 - Enterprise - Custom quote

Reply with the service name or number to learn more!
```

### Order Flow

```
User: /order
Bot: 🛒 **START AN ORDER**
     Please tell me:
     1️⃣ What service/product do you want?
     2️⃣ Quantity?
     3️⃣ Delivery address?

User: Service 1, Quantity 2, Ship to 123 Main St
Bot: ✅ **ORDER CONFIRMED**
     Order ID: ORD-1689234567
     Service: Service 1
     Quantity: 2
     Delivery Address: 123 Main St
     Total: $19.98
     
     You'll receive updates on your WhatsApp.
     Thank you for your order!
```

---

## Tips for Users

1. **Start with /start** - Begins conversation with bot
2. **Use /help** - If you're unsure about available options
3. **Type naturally** - Bot understands conversational language
4. **Use command shortcuts** - /order, /track, etc. for quick actions
5. **Save order IDs** - Keep order IDs for tracking
6. **Check /faq** - Many questions are answered in FAQ
7. **Contact support** - Use /support for issues not resolved by bot

---

## Customization

To customize command responses, edit the handler functions in:
- **Node.js:** `nodejs/app.js` (function definitions)
- **Python:** `python/app.py` (function definitions)

Each command handler can be modified to match your business needs.
