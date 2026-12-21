import type { CommandAction, CustomAppShortcut, LanguageMode, SavedContact } from '../types/sumi';
import { containsTeluguScript } from './i18n';

export interface KnownApp {
  id: string;
  name: string;
  aliases: string[];
  url: string;
  category: 'social' | 'media' | 'utility' | 'shopping' | 'payments' | 'work';
}

export const BUILTIN_APPS: KnownApp[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    aliases: ['whatsapp', 'whats app', 'watsapp', 'whtsapp', 'వాట్సాప్', 'వాట్స్ ఆప్', 'wa'],
    url: 'https://wa.me/',
    category: 'social',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    aliases: ['instagram', 'insta', 'ఇన్‌స్టాగ్రామ్', 'ఇన్స్టా', 'ig'],
    url: 'https://www.instagram.com/',
    category: 'social',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    aliases: ['youtube', 'you tube', 'yt', 'యూట్యూబ్'],
    url: 'https://www.youtube.com/',
    category: 'media',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    aliases: ['spotify', 'స్పాటిఫై'],
    url: 'https://open.spotify.com/',
    category: 'media',
  },
  {
    id: 'telegram',
    name: 'Telegram',
    aliases: ['telegram', 'టెలిగ్రామ్'],
    url: 'https://web.telegram.org/',
    category: 'social',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    aliases: ['facebook', 'fb', 'ఫేస్‌బుక్', 'ఫేస్బుక్'],
    url: 'https://www.facebook.com/',
    category: 'social',
  },
  {
    id: 'twitter',
    name: 'X (Twitter)',
    aliases: ['twitter', 'x', 'ట్విట్టర్'],
    url: 'https://x.com/',
    category: 'social',
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    aliases: ['snapchat', 'snap', 'స్నాప్‌చాట్'],
    url: 'https://web.snapchat.com/',
    category: 'social',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    aliases: ['linkedin', 'లింక్డ్‌ఇన్'],
    url: 'https://www.linkedin.com/',
    category: 'work',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    aliases: ['gmail', 'email', 'mail', 'జిమెయిల్', 'మెయిల్'],
    url: 'https://mail.google.com/',
    category: 'work',
  },
  {
    id: 'maps',
    name: 'Google Maps',
    aliases: ['google maps', 'maps', 'map', 'మ్యాప్స్', 'గూగుల్ మ్యాప్స్'],
    url: 'https://maps.google.com/',
    category: 'utility',
  },
  {
    id: 'chrome',
    name: 'Google',
    aliases: ['google', 'chrome', 'browser', 'గూగుల్', 'క్రోమ్'],
    url: 'https://www.google.com/',
    category: 'utility',
  },
  {
    id: 'calendar',
    name: 'Google Calendar',
    aliases: ['calendar', 'google calendar', 'క్యాలెండర్'],
    url: 'https://calendar.google.com/',
    category: 'work',
  },
  {
    id: 'drive',
    name: 'Google Drive',
    aliases: ['drive', 'google drive', 'డ్రైవ్'],
    url: 'https://drive.google.com/',
    category: 'work',
  },
  {
    id: 'docs',
    name: 'Google Docs',
    aliases: ['docs', 'google docs', 'డాక్స్'],
    url: 'https://docs.google.com/',
    category: 'work',
  },
  {
    id: 'meet',
    name: 'Google Meet',
    aliases: ['meet', 'google meet', 'మీట్'],
    url: 'https://meet.google.com/',
    category: 'work',
  },
  {
    id: 'github',
    name: 'GitHub',
    aliases: ['github', 'git hub', 'గిట్‌హబ్'],
    url: 'https://github.com/',
    category: 'work',
  },
  {
    id: 'netflix',
    name: 'Netflix',
    aliases: ['netflix', 'నెట్‌ఫ్లిక్స్'],
    url: 'https://www.netflix.com/',
    category: 'media',
  },
  {
    id: 'prime',
    name: 'Prime Video',
    aliases: ['prime video', 'amazon prime', 'prime', 'ప్రైమ్'],
    url: 'https://www.primevideo.com/',
    category: 'media',
  },
  {
    id: 'hotstar',
    name: 'JioHotstar',
    aliases: ['hotstar', 'jiohotstar', 'disney hotstar', 'హాట్‌స్టార్'],
    url: 'https://www.hotstar.com/',
    category: 'media',
  },
  {
    id: 'amazon',
    name: 'Amazon',
    aliases: ['amazon', 'అమెజాన్'],
    url: 'https://www.amazon.in/',
    category: 'shopping',
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    aliases: ['flipkart', 'ఫ్లిప్‌కార్ట్'],
    url: 'https://www.flipkart.com/',
    category: 'shopping',
  },
  {
    id: 'swiggy',
    name: 'Swiggy',
    aliases: ['swiggy', 'స్విగ్గీ'],
    url: 'https://www.swiggy.com/',
    category: 'shopping',
  },
  {
    id: 'zomato',
    name: 'Zomato',
    aliases: ['zomato', 'జొమాటో'],
    url: 'https://www.zomato.com/',
    category: 'shopping',
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    aliases: ['phonepe', 'phone pe', 'ఫోన్‌పే'],
    url: 'https://www.phonepe.com/',
    category: 'payments',
  },
  {
    id: 'gpay',
    name: 'Google Pay',
    aliases: ['gpay', 'google pay', 'g pay', 'జీపే'],
    url: 'https://pay.google.com/',
    category: 'payments',
  },
  {
    id: 'paytm',
    name: 'Paytm',
    aliases: ['paytm', 'పేటీఎం'],
    url: 'https://paytm.com/',
    category: 'payments',
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    aliases: ['pinterest', 'పింటరెస్ట్'],
    url: 'https://www.pinterest.com/',
    category: 'social',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    aliases: ['reddit', 'రెడిట్'],
    url: 'https://www.reddit.com/',
    category: 'social',
  },
  {
    id: 'notion',
    name: 'Notion',
    aliases: ['notion', 'నోషన్'],
    url: 'https://www.notion.so/',
    category: 'work',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    aliases: ['chatgpt', 'chat gpt'],
    url: 'https://chatgpt.com/',
    category: 'work',
  },
  {
    id: 'phone',
    name: 'Phone Dialer',
    aliases: ['phone', 'dialer', 'ఫోన్', 'డయలర్'],
    url: 'tel:',
    category: 'utility',
  },
  {
    id: 'messages',
    name: 'Messages (SMS)',
    aliases: ['sms', 'messages', 'మెసేజెస్'],
    url: 'sms:',
    category: 'utility',
  },
];

const FAMILY_SYNONYMS: Record<string, string[]> = {
  mummy: ['mummy', 'mom', 'mother', 'amma', 'ammi', 'maa', 'అమ్మ', 'మమ్మీ', 'మా అమ్మ', 'maa mummy'],
  daddy: ['daddy', 'dad', 'father', 'nanna', 'papa', 'appa', 'నాన్న', 'డాడీ', 'మా నాన్న', 'maa nanna'],
  brother: ['bro', 'brother', 'anna', 'annaya', 'tammudu', 'అన్న', 'తమ్ముడు'],
  sister: ['sis', 'sister', 'akka', 'chelli', 'అక్క', 'చెల్లి'],
};

export interface ParsedCommandResult {
  action: CommandAction;
  replyText: string;
}

export function isSafeActionUrl(raw: string): boolean {
  const trimmed = raw.trim().toLowerCase();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('sms:') ||
    trimmed.startsWith('mailto:')
  );
}

export function normalizePhoneDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  // Assume India +91 for bare 10-digit numbers
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function stripWakePrefix(text: string): string {
  return text
    .trim()
    .replace(/^(?:hey|hi|ok|okay|hello|హే|హలో)?\s*(?:sumi|సూమి|సుమి|సమీ)(?:\s+ai)?[\s,:.!-]*/i, '')
    .trim();
}

function cleanContactLabel(raw: string): string {
  return raw
    .replace(/^(?:my|maa|ma|naa|na|మా|నా)\s+/i, '')
    .replace(/\s+(?:ki|ke|ku|కి|కు)$/i, '')
    .trim();
}

function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function findMatchingContact(query: string, contacts: SavedContact[]): SavedContact | undefined {
  const q = cleanContactLabel(query).toLowerCase();
  if (!q) return undefined;

  // Direct match on name or aliases
  const direct = contacts.find((c) => {
    const names = [c.name, ...c.aliases].map((s) => s.trim().toLowerCase());
    return names.some((n) => n === q || n.includes(q) || q.includes(n));
  });
  if (direct) return direct;

  // Family synonym match (e.g., "maa mummy" matches contact named "Amma" or "Mom")
  for (const group of Object.values(FAMILY_SYNONYMS)) {
    if (group.some((term) => q === term || q.includes(term))) {
      const matched = contacts.find((c) => {
        const names = [c.name, ...c.aliases].map((s) => s.trim().toLowerCase());
        return names.some((n) => group.some((term) => n === term || n.includes(term)));
      });
      if (matched) return matched;
    }
  }
  return undefined;
}

function findMatchingApp(
  query: string,
  customApps: CustomAppShortcut[],
): { name: string; url: string } | undefined {
  const q = query.trim().toLowerCase().replace(/\s+app$/i, '').trim();
  if (!q) return undefined;

  for (const custom of customApps) {
    const names = [custom.name, ...custom.aliases].map((s) => s.trim().toLowerCase());
    if (names.some((n) => n === q || (n.length >= 2 && (q.includes(n) || n.includes(q))))) {
      if (isSafeActionUrl(custom.url)) {
        return { name: custom.name, url: custom.url };
      }
    }
  }

  // Exact match first across built-in apps
  for (const app of BUILTIN_APPS) {
    if (app.aliases.some((a) => a.toLowerCase() === q)) {
      return { name: app.name, url: app.url };
    }
  }

  // Substring match for longer aliases (avoids single-letter collisions like 'x' or 'wa')
  for (const app of BUILTIN_APPS) {
    if (
      app.aliases.some(
        (a) => a.length >= 3 && (q.includes(a.toLowerCase()) || a.toLowerCase().includes(q)),
      )
    ) {
      return { name: app.name, url: app.url };
    }
  }

  return undefined;
}

function replyLangIsTelugu(input: string, uiLang: LanguageMode): boolean {
  if (uiLang === 'te') return true;
  if (uiLang === 'en') return false;
  return (
    containsTeluguScript(input) ||
    /\b(chey|cheyi|pampu|open chey|teruvu|ki|lo|loo|ani|maa|naa|ante)\b/i.test(input)
  );
}

export function parseAssistantCommand(
  rawInput: string,
  contacts: SavedContact[],
  customApps: CustomAppShortcut[],
  languageMode: LanguageMode,
): ParsedCommandResult | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const isTe = replyLangIsTelugu(trimmed, languageMode);
  const body = stripWakePrefix(trimmed);
  if (!body) return null;

  // 1) WhatsApp message commands (Telugu/Tenglish + English)
  // Examples:
  // "maa mummy ki whatsapp loo hi ani message chey"
  // "mummy ki whatsapp lo hello pampu"
  // "send hi to mummy on whatsapp"
  // "whatsapp mummy hi"
  // "అమ్మకి వాట్సాప్ లో హాయ్ అని మెసేజ్ చేయి"
  const teWhatsappMatch = body.match(
    /^(.+?)\s*(?:ki|ku|కి|కు)\s+(?:whatsapp|వాట్సాప్)\s*(?:lo|loo|లో)\s+(.+?)\s*(?:ani\s+|అని\s+)?(?:message|msg|text|మెసేజ్)?\s*(?:chey|cheyi|cheyyi|cheyandi|pampu|pampinchu|send|చేయ్|చేయి|పంపు|పంపించు)\.?$/i,
  );
  const enWhatsappMatch = body.match(
    /^(?:send|message|msg|text)\s+(.+?)\s+(?:to\s+)(.+?)\s+(?:on|in|via)\s+(?:whatsapp|వాట్సాప్)\.?$/i,
  );
  const enWhatsappAlt = body.match(
    /^(?:whatsapp|వాట్సాప్)\s*(?:lo|loo|on|in)?\s*(.+?)\s*(?:ki|ku|to|కి|కు)\s+(.+?)\s*(?:ani\s+|అని\s+)?(?:message|msg|text|send|pampu|chey|cheyi|మెసేజ్|పంపు|చేయి)?\.?$/i,
  );
  const enSendToOn = body.match(
    /^(?:send|message|msg|text)\s+(?:whatsapp\s+)?(?:to\s+)?(.+?)\s+(?:saying|that|:)\s+(.+?)\.?$/i,
  );

  let waRecipientRaw = '';
  let waMessageRaw = '';

  if (teWhatsappMatch) {
    waRecipientRaw = teWhatsappMatch[1];
    waMessageRaw = teWhatsappMatch[2];
  } else if (enWhatsappMatch) {
    waMessageRaw = enWhatsappMatch[1].replace(/\b(a\s+)?(message|msg|text)\b/i, '').trim();
    waRecipientRaw = enWhatsappMatch[2];
  } else if (enWhatsappAlt) {
    waRecipientRaw = enWhatsappAlt[1];
    waMessageRaw = enWhatsappAlt[2];
  } else if (enSendToOn && /whatsapp|వాట్సాప్/i.test(body)) {
    waRecipientRaw = enSendToOn[1];
    waMessageRaw = enSendToOn[2];
  }

  if (waRecipientRaw && waMessageRaw) {
    const cleanRecipient = cleanContactLabel(waRecipientRaw);
    const cleanMsg = waMessageRaw
      .replace(/^["'“”]+|["'“”]+$/g, '')
      .replace(/\s+(?:ani|అని)$/i, '')
      .trim();

    if (cleanMsg) {
      const contact = findMatchingContact(cleanRecipient, contacts);
      const displayName = contact ? contact.name : capitalize(cleanRecipient);
      const digits = contact ? normalizePhoneDigits(contact.phone) : '';
      const encoded = encodeURIComponent(cleanMsg);
      const url = digits
        ? `https://wa.me/${digits}?text=${encoded}`
        : `https://api.whatsapp.com/send?text=${encoded}`;

      return {
        action: {
          kind: 'whatsapp_message',
          label: isTe
            ? `WhatsApp లో "${cleanMsg}" పంపండి (${displayName})`
            : `Send "${cleanMsg}" to ${displayName} on WhatsApp`,
          targetName: 'WhatsApp',
          url,
          contactName: displayName,
          phone: contact?.phone,
          message: cleanMsg,
          needsContactNumber: !digits,
        },
        replyText: digits
          ? isTe
            ? `${displayName} కి WhatsApp లో **"${cleanMsg}"** మెసేజ్ సిద్ధం చేశాను. క్రింది **WhatsApp లో పంపండి** బటన్ ట్యాప్ చేసి Send నొక్కండి.`
            : `Ready! I prepared **"${cleanMsg}"** for **${displayName}** on WhatsApp. Tap the button below to open their chat and hit Send.`
          : isTe
            ? `WhatsApp లో **"${cleanMsg}"** మెసేజ్ సిద్ధం చేశాను. ${displayName} ఫోన్ నంబర్ ఇంకా సేవ్ చేయలేదు — **Commands & Contacts** లో ${displayName} నంబర్ సేవ్ చేస్తే డైరెక్ట్‌గా వాళ్ళ చాట్ ఓపెన్ అవుతుంది. ప్రస్తుతానికి క్రింది బటన్ నొక్కి WhatsApp లో ${displayName} ని ఎంచుకోండి.`
            : `I prepared **"${cleanMsg}"** in WhatsApp. **${displayName}**'s phone number isn't saved yet — add it in **Commands & Contacts** to jump straight into their chat next time. Tap below to open WhatsApp and pick ${displayName}.`,
      };
    }
  }

  // 2) Phone call command
  // e.g. "mummy ki call chey", "call mummy", "అమ్మకి కాల్ చేయి"
  const teCallMatch = body.match(/^(.+?)\s*(?:ki|ku|కి|కు)\s+(?:call|ఫోన్|కాల్)\s*(?:chey|cheyi|cheyyi|cheyandi|చేయ్|చేయి)?\.?$/i);
  const enCallMatch = body.match(/^(?:call|dial|phone)\s+(.+?)\.?$/i);
  if (teCallMatch || enCallMatch) {
    const rawTarget = (teCallMatch?.[1] || enCallMatch?.[1] || '').trim();
    const cleanTarget = cleanContactLabel(rawTarget);
    if (cleanTarget) {
      const contact = findMatchingContact(cleanTarget, contacts);
      const displayName = contact ? contact.name : capitalize(cleanTarget);
      const digits = contact ? normalizePhoneDigits(contact.phone) : '';
      return {
        action: {
          kind: 'call',
          label: isTe ? `${displayName} కి కాల్ చేయండి` : `Call ${displayName}`,
          targetName: 'Phone',
          url: digits ? `tel:+${digits}` : 'tel:',
          contactName: displayName,
          phone: contact?.phone,
          needsContactNumber: !digits,
        },
        replyText: digits
          ? isTe
            ? `${displayName} (+${digits}) కి కాల్ చేయడానికి క్రింది బటన్ ట్యాప్ చేయండి.`
            : `Tap below to call **${displayName}** (${contact?.phone}).`
          : isTe
            ? `${displayName} ఫోన్ నంబర్ ఇంకా సేవ్ చేయలేదు. **Commands & Contacts** లో నంబర్ సేవ్ చేసి మళ్ళీ ట్రై చేయండి.`
            : `I don't have a saved number for **${displayName}** yet. Add it in **Commands & Contacts**, or tap below to open the dialer.`,
      };
    }
  }

  // 3) SMS command
  const teSmsMatch = body.match(
    /^(.+?)\s*(?:ki|ku|కి|కు)\s+(?:sms|text|మెసేజ్)\s*(?:lo|loo|లో)\s+(.+?)\s*(?:ani\s+)?(?:pampu|send|chey|cheyi|పంపు|చేయి)?\.?$/i,
  );
  if (teSmsMatch) {
    const cleanTarget = cleanContactLabel(teSmsMatch[1]);
    const cleanMsg = teSmsMatch[2].trim();
    const contact = findMatchingContact(cleanTarget, contacts);
    const displayName = contact ? contact.name : capitalize(cleanTarget);
    const digits = contact ? normalizePhoneDigits(contact.phone) : '';
    const smsUrl = digits
      ? `sms:+${digits}?body=${encodeURIComponent(cleanMsg)}`
      : `sms:?body=${encodeURIComponent(cleanMsg)}`;
    return {
      action: {
        kind: 'sms',
        label: isTe ? `${displayName} కి SMS పంపండి` : `Send SMS to ${displayName}`,
        targetName: 'Messages',
        url: smsUrl,
        contactName: displayName,
        message: cleanMsg,
        needsContactNumber: !digits,
      },
      replyText: isTe
        ? `${displayName} కి SMS లో **"${cleanMsg}"** సిద్ధం చేశాను. క్రింది బటన్ ట్యాప్ చేయండి.`
        : `Ready to send **"${cleanMsg}"** via SMS to **${displayName}**. Tap below to open Messages.`,
    };
  }

  // 4) YouTube search / play
  const ytMatch =
    body.match(/^(?:youtube|యూట్యూబ్)\s*(?:lo|loo|లో)\s+(.+?)\s*(?:play|search|pettu|chupinchu|ప్లే|పెట్టు|సెర్చ్)?\s*(?:chey|cheyi|cheyyi|cheyandi|చేయ్|చేయి)?\.?$/i) ||
    body.match(/^(?:play|search)\s+(.+?)\s+(?:on|in)\s+(?:youtube|యూట్యూబ్)\.?$/i);
  if (ytMatch && ytMatch[1]?.trim()) {
    const query = ytMatch[1].replace(/\s+(?:play|search|pettu|chupinchu|chey|cheyi|ప్లే|పెట్టు|సెర్చ్)$/i, '').trim();
    return {
      action: {
        kind: 'search',
        label: isTe ? `YouTube లో "${query}" ఓపెన్ చేయండి` : `Search "${query}" on YouTube`,
        targetName: 'YouTube',
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      },
      replyText: isTe
        ? `YouTube లో **"${query}"** కోసం ఫలితాలు సిద్ధంగా ఉన్నాయి. క్రింది బటన్ ట్యాప్ చేసి చూడండి.`
        : `Opening YouTube results for **"${query}"**. Tap below to launch YouTube.`,
    };
  }

  // 5) Google Maps search
  const mapsMatch =
    body.match(/^(?:google\s+)?(?:maps|మ్యాప్స్)\s*(?:lo|loo|లో)\s+(.+?)\s*(?:search|chupinchu|open|directions)?\s*(?:chey|cheyi|cheyyi|cheyandi|చేయ్|చేయి)?\.?$/i) ||
    body.match(/^(?:directions to|navigate to|map of)\s+(.+?)\.?$/i);
  if (mapsMatch && mapsMatch[1]?.trim()) {
    const place = mapsMatch[1].replace(/\s+(?:search|chupinchu|open|directions|chey|cheyi)$/i, '').trim();
    return {
      action: {
        kind: 'search',
        label: isTe ? `Google Maps లో "${place}"` : `Directions to ${place}`,
        targetName: 'Google Maps',
        url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`,
      },
      replyText: isTe
        ? `Google Maps లో **"${place}"** లొకేషన్ సిద్ధంగా ఉంది. క్రింది బటన్ ట్యాప్ చేయండి.`
        : `Ready to show **"${place}"** in Google Maps. Tap below to open.`,
    };
  }

  // 6) Google Search
  const googleMatch =
    body.match(/^(?:google|గూగుల్)\s*(?:lo|loo|లో)\s+(.+?)\s*(?:search|సెర్చ్)?\s*(?:chey|cheyi|చేయ్|చేయి)?\.?$/i) ||
    body.match(/^search\s+(?:for\s+)?(.+?)(?:\s+on\s+google)?\.?$/i);
  if (googleMatch && googleMatch[1]?.trim() && !/app/i.test(body)) {
    const query = googleMatch[1].replace(/\s+(?:search|chey|cheyi|సెర్చ్)$/i, '').trim();
    return {
      action: {
        kind: 'search',
        label: isTe ? `Google లో "${query}" వెతకండి` : `Search "${query}" on Google`,
        targetName: 'Google',
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      },
      replyText: isTe
        ? `Google లో **"${query}"** కోసం శోధన సిద్ధం చేశాను. క్రింది బటన్ ట్యాప్ చేయండి.`
        : `Here is your Google search for **"${query}"**. Tap below to open.`,
    };
  }

  // 7) Open ANY app command (English + Telugu + Tenglish)
  // e.g. "whatsapp open chey", "open instagram", "సుమి యూట్యూబ్ ఓపెన్ చేయి", "open my custom app"
  const teOpenMatch = body.match(
    /^(.+?)\s+(?:app\s+|యాప్\s+)?(?:open|launch|start|teruvu|ఓపెన్)\s*(?:chey|cheyi|cheyyi|cheyandi|చేయ్|చేయి|చేయండి)?\.?$/i,
  );
  const enOpenMatch = body.match(
    /^(?:open|launch|start|go to)\s+(?:the\s+)?(.+?)(?:\s+app)?\.?$/i,
  );

  const appCandidate = (teOpenMatch?.[1] || enOpenMatch?.[1] || '').trim();
  if (appCandidate && appCandidate.split(/\s+/).length <= 4) {
    const matched = findMatchingApp(appCandidate, customApps);
    if (matched) {
      return {
        action: {
          kind: 'open_app',
          label: isTe ? `${matched.name} ఓపెన్ చేయండి` : `Open ${matched.name}`,
          targetName: matched.name,
          url: matched.url,
        },
        replyText: isTe
          ? `**${matched.name}** యాప్ ఓపెన్ చేయడానికి సిద్ధంగా ఉంది! క్రింది బటన్ ట్యాప్ చేయండి.`
          : `Ready to open **${matched.name}**! Tap the button below to launch it.`,
      };
    }

    // If user explicitly asked to open an unknown app name, offer safe Google search / app shortcut hint
    if (/\b(app|open|ఓపెన్|teruvu)\b/i.test(body)) {
      const cleanName = capitalize(appCandidate.replace(/\s+app$/i, '').trim());
      return {
        action: {
          kind: 'search',
          label: isTe ? `${cleanName} యాప్‌ను వెతకండి` : `Find & open ${cleanName}`,
          targetName: cleanName,
          url: `https://www.google.com/search?q=${encodeURIComponent(`${cleanName} app`)}`,
        },
        replyText: isTe
          ? `**${cleanName}** లింక్ ఇంకా నా జాబితాలో లేదు. **Commands & Contacts** లో దీన్ని కస్టమ్ యాప్‌గా యాడ్ చేస్తే ఇకపై ఒక్క మాటతో ఓపెన్ అవుతుంది! ప్రస్తుతానికి క్రింది బటన్ ద్వారా ఓపెన్/సెర్చ్ చేయవచ్చు.`
          : `**${cleanName}** isn't in your quick-launch list yet. Add it under **Commands & Contacts** for one-tap launching anytime, or tap below to look it up.`,
      };
    }
  }

  return null;
}
