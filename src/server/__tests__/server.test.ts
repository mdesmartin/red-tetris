import request from 'supertest';
import express from 'express';

const app = express();
app.get('/ping', (_req, res) => {
  res.send('pong');
});

describe('Server basic test', () => {
  it('responds to /ping', async () => {
    const res = await request(app).get('/ping');
    expect(res.text).toBe('pong');
  });
});
