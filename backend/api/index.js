import { createApiHandler } from '../app.js';

const { handleApi } = createApiHandler();

export default async function handler(req, res) {
  await handleApi(req, res);
}
