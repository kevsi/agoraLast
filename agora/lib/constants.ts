import { Zone } from '@/types/zone';

export const ZONES: Zone[] = [
  { id: 'pulse', name: 'Actualités', path: '/pulse', color: 'yellow' },
  { id: 'savoir', name: 'Tutoriels', path: '/savoir', color: 'blue' },
  { id: 'avis', name: 'Avis', path: '/avis', color: 'green' },
  { id: 'place', name: 'Annonces', path: '/place', color: 'purple' },
  { id: 'forum', name: 'Débats', path: '/forum', color: 'red' },
  { id: 'dossiers', name: 'Dossiers', path: '/dossiers', color: 'teal' },
  { id: 'chaos-board', name: 'Chaos Board', path: '/chaos-board', color: 'orange' },
  { id: 'hall-of-fame', name: 'Hall of Fame', path: '/hall-of-fame', color: 'pink' },
];

export const API_BASE = '/api';
