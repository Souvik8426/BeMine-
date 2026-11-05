import type { Config, Context } from '@netlify/functions';
import { route } from '../lib/handlers';

export default async (req: Request, _context: Context): Promise<Response> => route(req);

export const config: Config = { path: '/api/*' };
