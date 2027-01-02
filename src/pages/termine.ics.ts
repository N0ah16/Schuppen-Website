import type { APIRoute } from 'astro';
import { ics, jeEinmal } from '../data/kalender';

export const GET: APIRoute = () => ics(jeEinmal(new Date().toISOString().slice(0, 10)));
