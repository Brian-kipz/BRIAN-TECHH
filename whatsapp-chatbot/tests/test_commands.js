const request = require('supertest');
const app = require('../nodejs/app');

describe('WhatsApp Chatbot Commands', () => {
  describe('GET /status', () => {
    it('should return bot status', async () => {
      const res = await request(app)
        .get('/status')
        .expect(200);
      
      expect(res.body.status).toBe('active');
    });
  });

  describe('POST /webhook', () => {
    it('should handle /start command', async () => {
      const res = await request(app)
        .post('/webhook')
        .send({
          Body: '/start',
          From: 'whatsapp:+1234567890'
        })
        .expect(200);
    });

    it('should handle /help command', async () => {
      const res = await request(app)
        .post('/webhook')
        .send({
          Body: '/help',
          From: 'whatsapp:+1234567890'
        })
        .expect(200);
    });

    it('should handle /menu command', async () => {
      const res = await request(app)
        .post('/webhook')
        .send({
          Body: '/menu',
          From: 'whatsapp:+1234567890'
        })
        .expect(200);
    });

    it('should handle natural language input', async () => {
      const res = await request(app)
        .post('/webhook')
        .send({
          Body: 'What are your services?',
          From: 'whatsapp:+1234567890'
        })
        .expect(200);
    });
  });

  describe('GET /orders/:id', () => {
    it('should return order not found for invalid ID', async () => {
      const res = await request(app)
        .get('/orders/INVALID-ID')
        .expect(404);
    });
  });
});
