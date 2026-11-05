import type { Config, Context } from '@netlify/functions';
import { cleanup } from '../lib/handlers';

export default async (_req: Request, _context: Context): Promise<Response> => {
  const deleted = await cleanup();
  console.log(`[bemine] cleanup deleted ${deleted} keys`);
  return new Response(JSON.stringify({ deleted }), {
    headers: { 'content-type': 'application/json' },
  });
};

export const config: Config = { schedule: '@hourly' };
