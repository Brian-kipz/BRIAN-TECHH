# Deployment Guide

## Table of Contents
1. [Heroku Deployment](#heroku-deployment)
2. [AWS Lambda](#aws-lambda)
3. [Docker](#docker)
4. [VPS Deployment](#vps-deployment)

---

## Heroku Deployment

### Prerequisites
- Heroku account ([heroku.com](https://www.heroku.com))
- Heroku CLI installed
- Git repository initialized

### Steps

1. **Login to Heroku**
   ```bash
   heroku login
   ```

2. **Create Heroku App**
   ```bash
   heroku create your-whatsapp-bot
   ```

3. **Add Buildpacks**
   ```bash
   # For Node.js
   heroku buildpacks:add heroku/nodejs
   
   # For Python
   heroku buildpacks:add heroku/python
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set TWILIO_ACCOUNT_SID=xxx
   heroku config:set TWILIO_AUTH_TOKEN=xxx
   heroku config:set OPENAI_API_KEY=xxx
   heroku config:set DB_HOST=xxx
   # ... set all .env variables
   ```

5. **Create Procfile**
   ```bash
   # For Node.js
   echo "web: node app.js" > Procfile
   
   # For Python
   echo "web: gunicorn app:app" > Procfile
   ```

6. **Deploy**
   ```bash
   git add .
   git commit -m "Initial deployment"
   git push heroku whatsapp-ai-chatbot:main
   ```

7. **View Logs**
   ```bash
   heroku logs --tail
   ```

8. **Update Webhook URL**
   ```
   https://your-whatsapp-bot.herokuapp.com/webhook
   ```

---

## AWS Lambda

### Prerequisites
- AWS account
- AWS CLI installed
- SAM CLI (Serverless Application Model)

### Steps

1. **Create SAM Template** (template.yaml)
   ```yaml
   AWSTemplateFormatVersion: '2010-09-09'
   Transform: AWS::Serverless-2016-10-31
   
   Resources:
     WhatsAppBotFunction:
       Type: AWS::Serverless::Function
       Properties:
         Handler: app.lambda_handler
         Runtime: nodejs18.x
         Environment:
           Variables:
             TWILIO_ACCOUNT_SID: !Ref TwilioAccountSid
             TWILIO_AUTH_TOKEN: !Ref TwilioAuthToken
             OPENAI_API_KEY: !Ref OpenAIApiKey
         Events:
           WebhookEvent:
             Type: Api
             Properties:
               Path: /webhook
               Method: POST
   
   Parameters:
     TwilioAccountSid:
       Type: String
     TwilioAuthToken:
       Type: String
     OpenAIApiKey:
       Type: String
   ```

2. **Deploy**
   ```bash
   sam deploy --guided
   ```

3. **Get API Gateway URL**
   ```bash
   aws cloudformation describe-stacks --stack-name whatsapp-bot | grep OutputValue
   ```

4. **Update Webhook URL**
   ```
   https://your-api-id.execute-api.region.amazonaws.com/Prod/webhook
   ```

---

## Docker

### Dockerfile (Node.js)
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

COPY . .

EXPOSE 3000

CMD ["node", "app.js"]
```

### Dockerfile (Python)
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
```

### Build and Run
```bash
# Build
docker build -t whatsapp-chatbot .

# Run locally
docker run -e PORT=8080 \
  -e TWILIO_ACCOUNT_SID=xxx \
  -e TWILIO_AUTH_TOKEN=xxx \
  -p 8080:8080 \
  whatsapp-chatbot

# Run with docker-compose
docker-compose up
```

### Docker Compose (with MySQL)
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DB_HOST: db
      DB_USER: root
      DB_PASSWORD: password
      DB_NAME: whatsapp_bot
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: whatsapp_bot
    volumes:
      - ./database/schema.sql:/docker-entrypoint-initdb.d/schema.sql
      - mysql_data:/var/lib/mysql

volumes:
  mysql_data:
```

---

## VPS Deployment (Ubuntu/Debian)

### Prerequisites
- VPS with Ubuntu/Debian
- SSH access
- Domain name (recommended)
- SSL certificate

### Installation Steps

1. **SSH into VPS**
   ```bash
   ssh root@your-vps-ip
   ```

2. **Update System**
   ```bash
   apt update && apt upgrade -y
   ```

3. **Install Node.js/Python**
   ```bash
   # Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   apt install -y nodejs
   
   # Or Python
   apt install -y python3 python3-pip python3-venv
   ```

4. **Install MySQL**
   ```bash
   apt install -y mysql-server
   mysql -u root -e "CREATE DATABASE whatsapp_bot;"
   mysql -u root whatsapp_bot < database/schema.sql
   ```

5. **Clone Repository**
   ```bash
   cd /var/www
   git clone your-repo-url whatsapp-chatbot
   cd whatsapp-chatbot
   ```

6. **Install Dependencies**
   ```bash
   # Node.js
   npm install
   
   # Python
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

7. **Configure Environment**
   ```bash
   cp .env.example .env
   nano .env  # Edit with your credentials
   ```

8. **Setup Systemd Service**
   ```bash
   # Node.js
   cat > /etc/systemd/system/whatsapp-bot.service << EOF
   [Unit]
   Description=WhatsApp AI Chatbot
   After=network.target
   
   [Service]
   Type=simple
   User=nobody
   WorkingDirectory=/var/www/whatsapp-chatbot
   ExecStart=/usr/bin/node /var/www/whatsapp-chatbot/app.js
   Restart=always
   Environment="NODE_ENV=production"
   
   [Install]
   WantedBy=multi-user.target
   EOF
   
   # Python
   cat > /etc/systemd/system/whatsapp-bot.service << EOF
   [Unit]
   Description=WhatsApp AI Chatbot
   After=network.target
   
   [Service]
   Type=simple
   User=nobody
   WorkingDirectory=/var/www/whatsapp-chatbot
   ExecStart=/var/www/whatsapp-chatbot/venv/bin/gunicorn app:app --bind 0.0.0.0:5000
   Restart=always
   
   [Install]
   WantedBy=multi-user.target
   EOF
   ```

9. **Start Service**
   ```bash
   systemctl daemon-reload
   systemctl enable whatsapp-bot
   systemctl start whatsapp-bot
   systemctl status whatsapp-bot
   ```

10. **Setup Nginx Reverse Proxy**
    ```bash
    apt install -y nginx
    
    cat > /etc/nginx/sites-available/whatsapp-bot << 'EOF'
    server {
        listen 80;
        server_name yourdomain.com;
        
        location / {
            proxy_pass http://localhost:3000;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }
    }
    EOF
    
    ln -s /etc/nginx/sites-available/whatsapp-bot /etc/nginx/sites-enabled/
    nginx -t
    systemctl restart nginx
    ```

11. **Setup SSL (Let's Encrypt)**
    ```bash
    apt install -y certbot python3-certbot-nginx
    certbot --nginx -d yourdomain.com
    ```

### Monitoring

```bash
# Check service status
systemctl status whatsapp-bot

# View logs
journalctl -u whatsapp-bot -f

# Check resource usage
top
df -h
```

---

## Environment Checklist

- [ ] Database configured and tested
- [ ] API keys added to environment
- [ ] Webhook URL updated in provider dashboard
- [ ] SSL certificate installed
- [ ] Logs configured and monitored
- [ ] Backups scheduled
- [ ] Rate limiting configured
- [ ] Error alerts setup
