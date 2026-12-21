import type { APIRoute } from 'astro';
import { ics, kommendeTermine } from '../data/kalender';

export const GET: APIRoute = () => ics(kommendeTermine());
