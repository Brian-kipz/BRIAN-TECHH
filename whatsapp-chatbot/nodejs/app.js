const express = require('express');
const bodyParser = require('body-parser');
const twilio = require('twilio');
const axios = require('axios');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Twilio Client
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// MySQL Connection Pool
let pool;

async function initializeDatabase() {
  pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
}

// ==================== COMMAND HANDLERS ====================

function greetUser() {
  return `👋 Welcome! I'm your AI Assistant.\n\nType /help to see all commands.\n\nHow can I assist you today?`;
}

function showHelp() {
  return `📋 **AVAILABLE COMMANDS:**\n\n/start - Start conversation\n/menu - View main menu\n/services - See our services\n/info - About us\n/order - Place an order\n/track - Track your order\n/faq - Frequently asked questions\n/contact - Get contact info\n/support - Customer support\n/prices - View pricing\n\n💡 Or just ask me anything!`;
}

function showMenu() {
  return `🏠 **MAIN MENU**\n\n1️⃣ Services - /services\n2️⃣ Place Order - /order\n3️⃣ Track Order - /track\n4️⃣ FAQ - /faq\n5️⃣ Contact Us - /contact\n6️⃣ Pricing - /prices\n7️⃣ Support - /support\n\nWhat would you like to do?`;
}

function getInfo() {
  return `ℹ️ **ABOUT US**\n\n🏢 Company: Your Business Name\n📍 Location: Your Address\n⏰ Hours: 9 AM - 6 PM (Mon-Fri)\n🌐 Website: www.yoursite.com\n📧 Email: info@yoursite.com\n\n✨ We provide quality services since 2020!`;
}

function listServices() {
  return `🛍️ **OUR SERVICES**\n\n✅ Service 1 - Premium Support - $9.99/month\n✅ Service 2 - Standard Plan - $19.99/month\n✅ Service 3 - Pro Package - $49.99/month\n✅ Service 4 - Enterprise - Custom quote\n\nReply with the service name or number to learn more!`;
}

function startOrder() {
  return `🛒 **START AN ORDER**\n\nPlease tell me:\n1️⃣ What service/product do you want?\n2️⃣ Quantity?\n3️⃣ Delivery address?\n\nOr type /menu to browse our services\n\n💳 We accept all major payment methods!`;
}

function trackOrder() {
  return `📦 **TRACK YOUR ORDER**\n\nPlease provide your Order ID (e.g., ORD-12345)\n\nYou can find it in your confirmation email.\n\n⏳ Typical delivery: 5-7 business days`;
}

function getContact() {
  return `📞 **CONTACT US**\n\n📱 WhatsApp: +1-XXX-XXX-XXXX\n📧 Email: support@yoursite.com\n🌐 Website: www.yoursite.com\n💬 Live Chat: Available 9 AM - 6 PM (Mon-Fri)\n\nWe typically respond within 1 hour!`;
}

function showFAQ() {
  return `❓ **FREQUENTLY ASKED QUESTIONS**\n\nQ1: What's your return policy?\n→ 30-day money-back guarantee\n\nQ2: Do you offer free shipping?\n→ Yes, on orders over \$50\n\nQ3: How long is delivery?\n→ 5-7 business days\n\nQ4: Do you take custom orders?\n→ Yes! Contact support@yoursite.com\n\nReply with Q1, Q2, Q3, or Q4 for more details`;
}

function getPrices() {
  return `💰 **PRICING**\n\n📦 Basic Plan: \$9.99/month\n🎯 Pro Plan: \$29.99/month\n🚀 Enterprise: Custom quote\n\n🎁 First month 50% off!\n\nType /order to get started`;
}

function getSupportOptions() {
  return `🆘 **CUSTOMER SUPPORT**\n\n📞 Call: +1-XXX-XXX-XXXX\n📧 Email: support@yoursite.com\n💬 Live Agent: Type 'agent' or 'connect me'\n🤖 AI Assistant: Ask me anything!\n⏰ Available: 24/7\n\nHow can we help you today?`;
}

// ==================== AI INTEGRATION ====================

async function getAIResponse(msg, conversationHistory = []) {
  try {
    const messages = [
      ...conversationHistory,
      {
        role: 'user',
        content: msg
      }
    ];

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: messages,
        max_tokens: 150,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('AI Error:', error.message);
    return "Sorry, I couldn't process that right now. Please try again or type /help for available commands.";
  }
}

// ==================== DATABASE OPERATIONS ====================

async function saveMessage(phone, message, response, messageType = 'user') {
  try {
    const connection = await pool.getConnection();
    await connection.execute(
      'INSERT INTO messages (phone, message, response, type, created_at) VALUES (?, ?, ?, ?, NOW())',
      [phone, message, response, messageType]
    );
    connection.release();
  } catch (error) {
    console.error('Database Error:', error);
  }
}

async function createOrder(phone, service, quantity, address) {
  try {
    const connection = await pool.getConnection();
    const orderId = `ORD-${Date.now()}`;
    
    await connection.execute(
      'INSERT INTO orders (order_id, phone, service, quantity, address, status, created_at) VALUES (?, ?, ?, ?, ?, "pending", NOW())',
      [orderId, phone, service, quantity, address]
    );
    
    connection.release();
    return orderId;
  } catch (error) {
    console.error('Order Creation Error:', error);
    return null;
  }
}

async function getOrder(orderId) {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      'SELECT * FROM orders WHERE order_id = ?',
      [orderId]
    );
    connection.release();
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    console.error('Get Order Error:', error);
    return null;
  }
}

// ==================== MAIN COMMAND HANDLER ====================

async function handleCommand(msg, phone) {
  const msgLower = msg.toLowerCase().trim();
  let response = '';

  // Command routing
  if (msgLower === '/start' || msgLower === 'hi' || msgLower === 'hello') {
    response = greetUser();
  }
  else if (msgLower === '/help') {
    response = showHelp();
  }
  else if (msgLower === '/menu') {
    response = showMenu();
  }
  else if (msgLower === '/services') {
    response = listServices();
  }
  else if (msgLower === '/info') {
    response = getInfo();
  }
  else if (msgLower === '/order') {
    response = startOrder();
  }
  else if (msgLower === '/track') {
    response = trackOrder();
  }
  else if (msgLower.startsWith('/track ')) {
    const orderId = msgLower.substring(7);
    const order = await getOrder(orderId);
    if (order) {
      response = `📦 **ORDER STATUS**\n\nOrder ID: ${order.order_id}\nStatus: ${order.status}\nService: ${order.service}\nQuantity: ${order.quantity}\n\n⏳ Estimated Delivery: 5-7 business days`;
    } else {
      response = `❌ Order not found. Please check your Order ID.`;
    }
  }
  else if (msgLower === '/contact') {
    response = getContact();
  }
  else if (msgLower === '/faq') {
    response = showFAQ();
  }
  else if (msgLower === '/support') {
    response = getSupportOptions();
  }
  else if (msgLower === '/prices') {
    response = getPrices();
  }
  else {
    // AI fallback for natural conversation
    response = await getAIResponse(msg);
  }

  return response;
}

// ==================== TWILIO WEBHOOK ====================

app.post('/webhook', async (req, res) => {
  const incomingMsg = req.body.Body || '';
  const from = req.body.From || '';

  console.log(`Message from ${from}: ${incomingMsg}`);

  // Handle command
  const response = await handleCommand(incomingMsg, from);

  // Save to database
  await saveMessage(from, incomingMsg, response, 'bot');

  // Send response
  await sendWhatsAppMessage(from, response);

  res.send('');
});

// ==================== WHATSAPP CLOUD API ====================

async function sendWhatsAppMessageCloudAPI(to, message) {
  try {
    await axios.post(
      `https://graph.instagram.com/v17.0/${process.env.WHATSAPP_PHONE_ID}/messages`,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to,
        type: 'text',
        text: {
          body: message
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error('WhatsApp Cloud API Error:', error.message);
  }
}

// ==================== SEND MESSAGE ====================

async function sendWhatsAppMessage(to, message) {
  if (process.env.API_PROVIDER === 'twilio') {
    await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: to,
      body: message
    });
  } else if (process.env.API_PROVIDER === 'cloud_api') {
    await sendWhatsAppMessageCloudAPI(to, message);
  }
}

// ==================== ROUTES ====================

app.get('/status', (req, res) => {
  res.json({
    status: 'active',
    timestamp: new Date(),
    uptime: process.uptime()
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

app.post('/orders', async (req, res) => {
  const { phone, service, quantity, address } = req.body;
  const orderId = await createOrder(phone, service, quantity, address);
  res.json({ orderId, status: 'created' });
});

app.get('/orders/:id', async (req, res) => {
  const order = await getOrder(req.params.id);
  res.json(order || { error: 'Order not found' });
});

// ==================== SERVER ====================

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await initializeDatabase();
    console.log('Database connected');

    app.listen(PORT, () => {
      console.log(`\n✅ WhatsApp AI Chatbot running on port ${PORT}`);
      console.log(`📱 Webhook URL: ${process.env.WEBHOOK_URL}/webhook`);
      console.log(`🤖 AI Provider: ${process.env.OPENAI_MODEL}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();

module.exports = app;
