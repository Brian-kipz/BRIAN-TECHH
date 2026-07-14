import os
import json
from flask import Flask, request, jsonify
from dotenv import load_dotenv
import openai
import mysql.connector
from datetime import datetime
import requests
from functools import wraps

load_dotenv()

app = Flask(__name__)

# Configuration
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')
WHATSAPP_TOKEN = os.getenv('WHATSAPP_TOKEN')
WHATSAPP_PHONE_ID = os.getenv('WHATSAPP_PHONE_ID')
TWILIO_ACCOUNT_SID = os.getenv('TWILIO_ACCOUNT_SID')
TWILIO_AUTH_TOKEN = os.getenv('TWILIO_AUTH_TOKEN')
API_PROVIDER = os.getenv('API_PROVIDER', 'twilio')

openai.api_key = OPENAI_API_KEY

# Database Connection
def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv('DB_HOST'),
        user=os.getenv('DB_USER'),
        password=os.getenv('DB_PASSWORD'),
        database=os.getenv('DB_NAME')
    )

# ==================== COMMAND HANDLERS ====================

def greet_user():
    return """👋 Welcome! I'm your AI Assistant.\n\nType /help to see all commands.\n\nHow can I assist you today?"""

def show_help():
    return """📋 **AVAILABLE COMMANDS:**\n\n/start - Start conversation\n/menu - View main menu\n/services - See our services\n/info - About us\n/order - Place an order\n/track - Track your order\n/faq - Frequently asked questions\n/contact - Get contact info\n/support - Customer support\n/prices - View pricing\n\n💡 Or just ask me anything!"""

def show_menu():
    return """🏠 **MAIN MENU**\n\n1️⃣ Services - /services\n2️⃣ Place Order - /order\n3️⃣ Track Order - /track\n4️⃣ FAQ - /faq\n5️⃣ Contact Us - /contact\n6️⃣ Pricing - /prices\n7️⃣ Support - /support\n\nWhat would you like to do?"""

def get_info():
    return """ℹ️ **ABOUT US**\n\n🏢 Company: Your Business Name\n📍 Location: Your Address\n⏰ Hours: 9 AM - 6 PM (Mon-Fri)\n🌐 Website: www.yoursite.com\n📧 Email: info@yoursite.com\n\n✨ We provide quality services since 2020!"""

def list_services():
    return """🛍️ **OUR SERVICES**\n\n✅ Service 1 - Premium Support - $9.99/month\n✅ Service 2 - Standard Plan - $19.99/month\n✅ Service 3 - Pro Package - $49.99/month\n✅ Service 4 - Enterprise - Custom quote\n\nReply with the service name or number to learn more!"""

def start_order():
    return """🛒 **START AN ORDER**\n\nPlease tell me:\n1️⃣ What service/product do you want?\n2️⃣ Quantity?\n3️⃣ Delivery address?\n\nOr type /menu to browse our services\n\n💳 We accept all major payment methods!"""

def track_order():
    return """📦 **TRACK YOUR ORDER**\n\nPlease provide your Order ID (e.g., ORD-12345)\n\nYou can find it in your confirmation email.\n\n⏳ Typical delivery: 5-7 business days"""

def get_contact():
    return """📞 **CONTACT US**\n\n📱 WhatsApp: +1-XXX-XXX-XXXX\n📧 Email: support@yoursite.com\n🌐 Website: www.yoursite.com\n💬 Live Chat: Available 9 AM - 6 PM (Mon-Fri)\n\nWe typically respond within 1 hour!"""

def show_faq():
    return """❓ **FREQUENTLY ASKED QUESTIONS**\n\nQ1: What's your return policy?\n→ 30-day money-back guarantee\n\nQ2: Do you offer free shipping?\n→ Yes, on orders over $50\n\nQ3: How long is delivery?\n→ 5-7 business days\n\nQ4: Do you take custom orders?\n→ Yes! Contact support@yoursite.com\n\nReply with Q1, Q2, Q3, or Q4 for more details"""

def get_prices():
    return """💰 **PRICING**\n\n📦 Basic Plan: $9.99/month\n🎯 Pro Plan: $29.99/month\n🚀 Enterprise: Custom quote\n\n🎁 First month 50% off!\n\nType /order to get started"""

def get_support_options():
    return """🆘 **CUSTOMER SUPPORT**\n\n📞 Call: +1-XXX-XXX-XXXX\n📧 Email: support@yoursite.com\n💬 Live Agent: Type 'agent' or 'connect me'\n🤖 AI Assistant: Ask me anything!\n⏰ Available: 24/7\n\nHow can we help you today?"""

# ==================== AI INTEGRATION ====================

def get_ai_response(message, conversation_history=None):
    """Get AI response using OpenAI GPT"""
    try:
        if conversation_history is None:
            conversation_history = []
        
        # Add current message
        conversation_history.append({
            "role": "user",
            "content": message
        })
        
        response = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=conversation_history,
            max_tokens=150,
            temperature=0.7
        )
        
        return response['choices'][0]['message']['content']
    except Exception as e:
        print(f"AI Error: {str(e)}")
        return "Sorry, I couldn't process that right now. Please try again or type /help for available commands."

# ==================== DATABASE OPERATIONS ====================

def save_message(phone, message, response, msg_type='user'):
    """Save message to database"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO messages (phone, message, response, type, created_at) VALUES (%s, %s, %s, %s, %s)",
            (phone, message, response, msg_type, datetime.now())
        )
        conn.commit()
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Database Error: {str(e)}")

def create_order(phone, service, quantity, address):
    """Create a new order"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        order_id = f"ORD-{int(datetime.now().timestamp())}"
        
        cursor.execute(
            "INSERT INTO orders (order_id, phone, service, quantity, address, status, created_at) VALUES (%s, %s, %s, %s, %s, %s, %s)",
            (order_id, phone, service, quantity, address, 'pending', datetime.now())
        )
        conn.commit()
        cursor.close()
        conn.close()
        return order_id
    except Exception as e:
        print(f"Order Creation Error: {str(e)}")
        return None

def get_order(order_id):
    """Get order details"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM orders WHERE order_id = %s", (order_id,))
        order = cursor.fetchone()
        cursor.close()
        conn.close()
        return order
    except Exception as e:
        print(f"Get Order Error: {str(e)}")
        return None

# ==================== MAIN COMMAND HANDLER ====================

def handle_command(message, phone):
    """Process incoming message and return appropriate response"""
    msg_lower = message.lower().strip()
    response = ''
    
    # Command routing
    if msg_lower in ['/start', 'hi', 'hello', 'hola']:
        response = greet_user()
    elif msg_lower == '/help':
        response = show_help()
    elif msg_lower == '/menu':
        response = show_menu()
    elif msg_lower == '/services':
        response = list_services()
    elif msg_lower == '/info':
        response = get_info()
    elif msg_lower == '/order':
        response = start_order()
    elif msg_lower == '/track':
        response = track_order()
    elif msg_lower.startswith('/track '):
        order_id = msg_lower[7:]
        order = get_order(order_id)
        if order:
            response = f"""📦 **ORDER STATUS**\n\nOrder ID: {order['order_id']}\nStatus: {order['status']}\nService: {order['service']}\nQuantity: {order['quantity']}\n\n⏳ Estimated Delivery: 5-7 business days"""
        else:
            response = "❌ Order not found. Please check your Order ID."
    elif msg_lower == '/contact':
        response = get_contact()
    elif msg_lower == '/faq':
        response = show_faq()
    elif msg_lower == '/support':
        response = get_support_options()
    elif msg_lower == '/prices':
        response = get_prices()
    else:
        # AI fallback
        response = get_ai_response(message)
    
    return response

# ==================== SEND MESSAGE ====================

def send_whatsapp_message(to, message):
    """Send WhatsApp message via configured provider"""
    if API_PROVIDER == 'twilio':
        send_via_twilio(to, message)
    elif API_PROVIDER == 'cloud_api':
        send_via_cloud_api(to, message)

def send_via_twilio(to, message):
    """Send message via Twilio"""
    try:
        from twilio.rest import Client
        client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        message = client.messages.create(
            from_=os.getenv('TWILIO_WHATSAPP_NUMBER'),
            to=to,
            body=message
        )
        print(f"Message sent via Twilio: {message.sid}")
    except Exception as e:
        print(f"Twilio Error: {str(e)}")

def send_via_cloud_api(to, message):
    """Send message via WhatsApp Cloud API"""
    try:
        headers = {
            'Authorization': f'Bearer {WHATSAPP_TOKEN}',
            'Content-Type': 'application/json'
        }
        payload = {
            'messaging_product': 'whatsapp',
            'recipient_type': 'individual',
            'to': to,
            'type': 'text',
            'text': {'body': message}
        }
        response = requests.post(
            f'https://graph.instagram.com/v17.0/{WHATSAPP_PHONE_ID}/messages',
            json=payload,
            headers=headers
        )
        print(f"Message sent via Cloud API: {response.status_code}")
    except Exception as e:
        print(f"Cloud API Error: {str(e)}")

# ==================== ROUTES ====================

@app.route('/webhook', methods=['POST'])
def webhook():
    """Receive incoming messages from WhatsApp"""
    try:
        data = request.get_json()
        incoming_msg = data.get('message', {}).get('text', {}).get('body', '')
        sender = data.get('message', {}).get('from', '')
        
        print(f"Message from {sender}: {incoming_msg}")
        
        # Handle command
        response = handle_command(incoming_msg, sender)
        
        # Save to database
        save_message(sender, incoming_msg, response, 'bot')
        
        # Send response
        send_whatsapp_message(sender, response)
        
        return jsonify({'status': 'ok'}), 200
    except Exception as e:
        print(f"Webhook Error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/status', methods=['GET'])
def status():
    """Health check endpoint"""
    return jsonify({
        'status': 'active',
        'timestamp': datetime.now().isoformat(),
        'uptime': 'running'
    }), 200

@app.route('/health', methods=['GET'])
def health():
    """Health check"""
    return jsonify({'status': 'healthy'}), 200

@app.route('/orders', methods=['POST'])
def create_order_route():
    """Create a new order via API"""
    try:
        data = request.get_json()
        order_id = create_order(
            data.get('phone'),
            data.get('service'),
            data.get('quantity'),
            data.get('address')
        )
        return jsonify({'order_id': order_id, 'status': 'created'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/orders/<order_id>', methods=['GET'])
def get_order_route(order_id):
    """Get order details via API"""
    try:
        order = get_order(order_id)
        if order:
            return jsonify(order), 200
        else:
            return jsonify({'error': 'Order not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# ==================== MAIN ====================

if __name__ == '__main__':
    PORT = os.getenv('PORT', 5000)
    print(f"\n✅ WhatsApp AI Chatbot running on port {PORT}")
    print(f"📱 API Provider: {API_PROVIDER}")
    app.run(debug=True, port=int(PORT))
