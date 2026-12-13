import { createApiHandler } from '../backend/app.js';

const { handleApi } = createApiHandler();

export default async function handler(req, res) {
  if (!req.url || req.url === '/') {
    req.url = '/api/health';
  }
  await handleApi(req, res);
}
