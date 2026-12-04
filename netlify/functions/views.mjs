// Live view counter for the home page, stored in Netlify Blobs.
// POST counts a visit and returns the total; GET only reads it.
import { getStore } from '@netlify/blobs';

export default async (req) => {
  const store = getStore('views');
  let views = Number(await store.get('home')) || 0;
  if (req.method === 'POST') {
    views += 1;
    await store.set('home', String(views));
  }
  return Response.json({ views }, { headers: { 'cache-control': 'no-store' } });
};

export const config = { path: '/api/views', method: ['GET', 'POST'] };
