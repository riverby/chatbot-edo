import { buildSystemPrompt } from './persona.js';

export const HISTORY_TURN_LIMIT = 30;

export function buildMessages({ profile, history, message }) {
  const recent = history.slice(-HISTORY_TURN_LIMIT * 2);
  return [
    { role: 'system', content: buildSystemPrompt(profile) },
    ...recent.map(({ role, content }) => ({ role, content })),
    { role: 'user', content: message },
  ];
}
