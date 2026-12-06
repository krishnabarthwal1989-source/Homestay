/**
 * Multilingual Emergency Shutdown command matcher for Owner/Admin Mode.
 * Uses strict full-command matching (with optional leading slash) so casually
 * mentioning words like "turn off" inside a paragraph never triggers shutdown.
 */

const EXACT_COMMANDS = [
  // English
  'turn off',
  'switch off',
  'turn off admin',
  'turn off admin mode',
  'turn off owner',
  'turn off owner mode',
  'switch off admin',
  'switch off admin mode',
  'switch off owner',
  'switch off owner mode',
  'disable admin',
  'disable admin mode',
  'disable owner',
  'disable owner mode',
  'shutdown admin',
  'shutdown admin mode',
  'shutdown owner mode',
  'emergency shutdown',
  'lock admin',
  'lock admin mode',
  'lock owner mode',
  'exit admin mode',
  'exit owner mode',

  // Hinglish (Romanized Hindi)
  'band karo',
  'band kar do',
  'band karein',
  'admin band karo',
  'admin mode band karo',
  'admin mode band kar do',
  'owner band karo',
  'owner mode band karo',
  'owner mode band kar do',
  'switch off karo',
  'turn off karo',
  'off karo',

  // Hindi (Devanagari)
  'बंद करो',
  'बंद कर दो',
  'बंद करें',
  'एडमिन बंद करो',
  'एडमिन मोड बंद करो',
  'एडमिन मोड बंद कर दो',
  'एडमिन मोड बंद करें',
  'ओनर मोड बंद करो',
  'मालिक मोड बंद करो',

  // Punjabi (Gurmukhi & Romanized)
  'ਬੰਦ ਕਰੋ',
  'ਐਡਮਿਨ ਮੋਡ ਬੰਦ ਕਰੋ',
  'ਓਨਰ ਮੋਡ ਬੰਦ ਕਰੋ',
  'admin mode band karo ji',

  // Spanish
  'apagar',
  'apagar modo admin',
  'desactivar modo admin',
  'desactivar modo propietario',

  // French
  'eteindre',
  'éteindre',
  'desactiver mode admin',
  'désactiver le mode admin',
  'désactiver mode admin',

  // German
  'ausschalten',
  'admin-modus deaktivieren',
  'admin modus ausschalten',

  // Arabic
  'إيقاف',
  'إيقاف وضع المسؤول',
  'تعطيل وضع المسؤول',

  // Japanese
  'オフにする',
  '管理者モードをオフ',
  '管理者モードを無効にする',

  // Portuguese
  'desligar',
  'desativar modo admin',
];

const COMMAND_SET = new Set(EXACT_COMMANDS.map((cmd) => normalizeCommand(cmd)));

export function normalizeCommand(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/^\/+/, '')
    .replace(/[.!?।]+$/u, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Returns true ONLY when the entire submitted input explicitly matches
 * a recognized multilingual shutdown command (max 64 chars).
 */
export function isExplicitShutdownCommand(raw) {
  const normalized = normalizeCommand(raw);
  if (!normalized || normalized.length > 64) return false;
  return COMMAND_SET.has(normalized);
}
