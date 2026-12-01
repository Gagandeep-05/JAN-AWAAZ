import { routeToAuthority } from './authorityRouter.js';
import {
  ACRONYMS,
  CITY_STATE_DIRECTORY,
  COMMON_DEVANAGARI_WORDS,
  COMMON_TAMIL_WORDS,
  DEPARTMENT_LEXICONS,
  HINDI_NUMBER_WORDS,
  SECONDARY_DEPARTMENT_THRESHOLD,
  TIME_UNIT_MAP,
  URGENCY_RULES
} from './lexicons.js';

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;
const TAMIL_REGEX = /[\u0B80-\u0BFF]/;

const DEVANAGARI_DIGITS = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
};

const CONSONANTS = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ng',
  च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'ny',
  ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
  य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh',
  ष: 'sh', स: 's', ह: 'h', ळ: 'l',
  क़: 'q', ख़: 'kh', ग़: 'gh', ज़: 'z', ड़: 'd', ढ़: 'dh', फ़: 'f'
};

const INDEPENDENT_VOWELS = {
  अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo',
  ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', अं: 'am', अः: 'ah'
};

const VOWEL_SIGNS = {
  'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
  'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ं': 'n', 'ँ': 'n', 'ः': 'h', '्': '', '़': ''
};

function transliterateDevanagariWord(word) {
  if (!DEVANAGARI_REGEX.test(word)) {
    return word;
  }

  const stripped = word.replace(/[।॥,.;!?]/g, '');
  if (COMMON_DEVANAGARI_WORDS[stripped]) {
    return COMMON_DEVANAGARI_WORDS[stripped];
  }

  let result = '';
  const chars = Array.from(stripped);
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    if (DEVANAGARI_DIGITS[ch]) {
      result += DEVANAGARI_DIGITS[ch];
      continue;
    }
    if (INDEPENDENT_VOWELS[ch]) {
      result += INDEPENDENT_VOWELS[ch];
      continue;
    }
    if (CONSONANTS[ch]) {
      result += CONSONANTS[ch];
      const next = chars[i + 1];
      if (next && VOWEL_SIGNS[next] !== undefined) {
        result += VOWEL_SIGNS[next];
        i += 1;
        if (chars[i + 1] === 'ं' || chars[i + 1] === 'ँ') {
          result += 'n';
          i += 1;
        }
      } else if (next && (CONSONANTS[next] || INDEPENDENT_VOWELS[next])) {
        result += 'a';
      }
      continue;
    }
    if (VOWEL_SIGNS[ch] !== undefined) {
      result += VOWEL_SIGNS[ch];
      continue;
    }
    result += ch;
  }
  return result;
}

function transliterateTamilWord(word) {
  if (!TAMIL_REGEX.test(word)) {
    return word;
  }
  const stripped = word.replace(/[।॥,.;!?]/g, '');
  if (COMMON_TAMIL_WORDS[stripped]) {
    return COMMON_TAMIL_WORDS[stripped];
  }
  return stripped;
}

export function transliterateIndicText(text) {
  return text
    .split(/\s+/)
    .map((token) => {
      if (DEVANAGARI_REGEX.test(token)) return transliterateDevanagariWord(token);
      if (TAMIL_REGEX.test(token)) return transliterateTamilWord(token);
      return token;
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeDigits(text) {
  return text.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] || d);
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsTerm(textLower, term) {
  const isAscii = /^[\x00-\x7F]+$/.test(term);
  if (isAscii) {
    const pattern = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(term)}(?:$|[^a-z0-9])`, 'i');
    return pattern.test(textLower);
  }
  return textLower.includes(term);
}

function toTitleCaseLocation(raw) {
  if (!raw) return '';
  const transliterated =
    DEVANAGARI_REGEX.test(raw) || TAMIL_REGEX.test(raw) ? transliterateIndicText(raw) : raw;
  const minorWords = new Set(['of', 'and', 'near', 'at', 'in', 'on', 'opp', 'opposite']);
  const tokens = transliterated
    .replace(/[।,.;!?]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

  return tokens
    .map((word, index) => {
      const upper = word.replace(/\./g, '').toUpperCase();
      if (ACRONYMS.has(upper)) {
        return upper;
      }
      if (/^(?:NH|SH)-?\d+$/i.test(word)) {
        return word.toUpperCase();
      }
      if (/^\d+[a-z]?$/i.test(word)) {
        return word.toUpperCase();
      }
      if (/^st\.?$/i.test(word)) {
        return 'St.';
      }
      const lower = word.toLowerCase();
      if (index > 0 && minorWords.has(lower)) {
        return lower;
      }
      if (TAMIL_REGEX.test(word)) {
        return word;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

const CIVIC_PLACE_TERMS = [
  'sector', 'ward', 'block', 'phase', 'pocket', 'gali', 'lane', 'street', 'road', 'marg',
  'chowk', 'chauraha', 'market', 'bazaar', 'bazar', 'mandi', 'nagar', 'colony', 'mohalla',
  'vihar', 'puram', 'enclave', 'extension', 'society', 'apartments', 'park', 'garden',
  'school', 'college', 'hospital', 'clinic', 'dispensary', 'mandir', 'temple', 'masjid',
  'mosque', 'gurudwara', 'church', 'gate', 'station', 'metro', 'bus stand', 'bus stop',
  'bridge', 'flyover', 'underpass', 'crossing', 'circle', 'complex', 'mall', 'plaza',
  'toll', 'highway', 'nh-', 'pune', 'mumbai', 'chennai', 'delhi', 'gurugram', 'manesar',
  'bengaluru', 'lucknow', 'jaipur', 'hyderabad', 'shivajinagar', 'anna', 'velachery',
  'वार्ड', 'प्रभाग', 'सेक्टर', 'ब्लॉक', 'नगर', 'कॉलोनी', 'मोहल्ला', 'बाजार', 'मार्केट', 'मंडी',
  'रोड', 'मार्ग', 'रस्ता', 'चौक', 'पार्क', 'स्कूल', 'शाळा', 'अस्पताल', 'हॉस्पिटल', 'मंदिर',
  'गेट', 'स्टेशन', 'पुणे', 'मुंबई', 'शिवाजीनगर',
  'நகர்', 'சாலை', 'தெரு', 'வார்டு', 'சென்னை', 'அண்ணா', 'பள்ளி', 'மருத்துவமனை', 'பூங்கா'
];

const NON_LOCATION_LEADING = new Set([
  'mere', 'hamare', 'humare', 'yahan', 'yaha', 'wahan', 'idhar', 'udhar', 'aaj', 'kal',
  'pichle', 'subah', 'raat', 'aur', 'the', 'a', 'an', 'this', 'that', 'our', 'my', 'very',
  'huge', 'big', 'deep', 'dangerous', 'broken', 'damaged', 'there', 'is', 'are', 'was',
  'national', 'my', 'आमच्या', 'येथे', 'माझ्या',
  'मेरे', 'हमारे', 'यहाँ', 'यहा', 'वहाँ', 'आज', 'कल', 'पिछले', 'पूरा', 'पूरी', 'बहुत', 'और'
]);

const ISSUE_STOP_WORDS = new Set([
  'streetlight', 'street', 'light', 'lights', 'kachra', 'kooda', 'garbage', 'trash',
  'pothole', 'potholes', 'gaddha', 'gadda', 'naali', 'nali', 'drain', 'sewer', 'paani',
  'water', 'pipeline', 'pipe', 'transformer', 'bijli', 'electricity', 'kharab', 'jaam',
  'band', 'tooti', 'broken', 'damaged', 'sparking', 'leak', 'leaking', 'overflow',
  'स्ट्रीटलाइट', 'कचरा', 'कूड़ा', 'गड्ढा', 'खड्डा', 'नाली', 'सीवर', 'पानी', 'पाणी',
  'पाइपलाइन', 'बिजली', 'खराब', 'जाम', 'बंद', 'குடிநீர்', 'குழாய்', 'குப்பை', 'சாக்கடை'
]);

function cleanLocationCandidate(candidate) {
  if (!candidate) return '';
  let text = normalizeDigits(candidate)
    .replace(/^(?:in|at|on|near|outside|opposite|opp\.?|behind|along|in front of)\s+/i, '')
    .trim();

  text = text.replace(
    /^(?:pichle|पिछले)?\s*(?:\d+|ek|do|teen|char|paanch|panch|kai|एक|दो|तीन|चार|पांच|पाँच|कई|दोन|இரண்டு|மூன்று)\s+(?:din|dino|dinon|hafte|mahine|ghante|days?|weeks?|months?|hours?|दिन|दिनों|हफ्ते|महीने|घंटे|दिवस|दिवसांपासून|நாள்|நாட்களாக)\s+(?:se|से|for)\s+/i,
    ''
  );
  text = text.replace(/^(?:kal\s+raat\s+se|कल\s+रात\s+से|kal\s+se|कल\s+से)\s+/i, '');

  const words = text.split(/\s+/).filter(Boolean);
  while (words.length > 0 && NON_LOCATION_LEADING.has(words[0].toLowerCase())) {
    words.shift();
  }

  while (words.length > 0 && ISSUE_STOP_WORDS.has(words[words.length - 1].toLowerCase())) {
    words.pop();
  }

  const joined = words.join(' ').replace(/[।,.;:!?]+$/g, '').trim();
  if (!joined || joined.length < 3) return '';

  const lowerJoined = joined.toLowerCase();
  if (lowerJoined === 'the road' || lowerJoined === 'road' || lowerJoined === 'sadak' || lowerJoined === 'सड़क') {
    return '';
  }

  const hasCivicMarker = CIVIC_PLACE_TERMS.some((term) => lowerJoined.includes(term));
  const hasDigit = /\d/.test(joined);
  const wordCount = words.length;
  if (!hasCivicMarker && !hasDigit && wordCount < 2) {
    return '';
  }

  return toTitleCaseLocation(joined);
}

export function extractDuration(rawText) {
  const text = normalizeDigits(rawText);
  const lower = text.toLowerCase();

  if (/\bkal raat\b|कल रात|काल रात्री|since last night|last night/i.test(lower)) {
    return 'Since last night';
  }
  if (/\bkal subah\b|कल सुबह|yesterday morning/i.test(lower)) {
    return 'Since yesterday morning';
  }
  if (/\baaj subah\b|आज सुबह|this morning/i.test(lower)) {
    return 'Since this morning';
  }
  if (/\bkal se\b|कल से|कालपासून|since yesterday/i.test(lower)) {
    return 'Since yesterday';
  }
  if (/\bsubah se\b|सुबह से|सकाळपासून|since morning/i.test(lower)) {
    return 'Since morning';
  }
  if (/\braat se\b|रात से|since night/i.test(lower)) {
    return 'Since night';
  }
  if (/\bpichle kuch dino?\b|पिछले कुछ दिनों|few days|kuch dino se/i.test(lower)) {
    return 'Several days';
  }

  const unitKeys = Object.keys(TIME_UNIT_MAP).map(escapeRegExp).join('|');
  const numKeys = Object.keys(HINDI_NUMBER_WORDS).map(escapeRegExp).join('|');
  const durationRegex = new RegExp(
    `(?:^|[\\s,])(\\d+|${numKeys})\\s+(${unitKeys})(?:$|\\s|[.,।])`,
    'i'
  );

  const match = text.match(durationRegex);
  if (!match) {
    return '';
  }

  const rawNum = match[1].toLowerCase();
  const rawUnit = match[2].toLowerCase();
  const value = /^\d+$/.test(rawNum) ? Number(rawNum) : HINDI_NUMBER_WORDS[rawNum];
  const baseUnit = TIME_UNIT_MAP[rawUnit] || 'days';

  if (value === 'several') {
    const plural = baseUnit.endsWith('s') ? baseUnit : `${baseUnit}s`;
    return `Several ${plural}`;
  }

  const singular = baseUnit.replace(/s$/, '');
  const plural = `${singular}s`;
  return `${value} ${value === 1 ? singular : plural}`;
}

export function extractLocation(rawText) {
  const text = normalizeDigits(rawText).replace(/\s+/g, ' ').trim();

  // 1. Hinglish / Hindi / Marathi / Tamil postposition pattern
  const postpositionRegex =
    /([A-Za-z0-9\u0900-\u097F\u0B80-\u0BFF.\-']+(?:\s+[A-Za-z0-9\u0900-\u097F\u0B80-\u0BFF.\-']+){0,5})\s+(?:ke\s+(?:paas|pas|samne|saamne|bahar|peeche|piche|aage|kareeb)|mein|me|par|pe|के\s+(?:पास|सामने|बाहर|पीछे)|में|पर|मध्ये|जवळ|पाशी|येथे|असलेल्या|அருகே|அருகில்|பகுதியில்)(?=\s|$|[.,।])/gi;

  for (const match of text.matchAll(postpositionRegex)) {
    const cleaned = cleanLocationCandidate(match[1]);
    if (cleaned) {
      return cleaned;
    }
  }

  // 2. English preposition pattern: "near/at/opposite/outside <Location>"
  const prepRegex =
    /(?:^|\s)(?:near|opposite|opp\.?|outside|behind|in front of|at|on|along)\s+([A-Za-z0-9.\-']+(?:\s+[A-Za-z0-9.\-']+){0,6}?)(?=\s+(?:for\s+\d|for\s+(?:a|an|one|two|three|four|five|several|many)\b|since\b|causing\b|due\b|because\b|where\b|which\b|with\b|is\b|are\b|has\b|have\b|and\b|aur\b)|[.,!?]|$)/gi;

  for (const match of text.matchAll(prepRegex)) {
    const cleaned = cleanLocationCandidate(match[1]);
    if (cleaned) {
      return cleaned;
    }
  }

  // 3. Direct structured civic prefix pattern anywhere in text
  const structuredRegex =
    /\b((?:sector|ward|block|phase|pocket|nh-?\d+)\s*[a-z0-9\-]*(?:\s+(?:main\s+)?(?:market|bazaar|chowk|nagar|colony|road|park|gate|school|hospital|enclave|toll\s*plaza|[a-z]+)){0,3})/i;
  const structuredMatch = text.match(structuredRegex);
  if (structuredMatch) {
    const cleaned = cleanLocationCandidate(structuredMatch[1]);
    if (cleaned) {
      return cleaned;
    }
  }

  // 4. Devanagari structured prefix pattern
  const devStructuredRegex = /((?:वार्ड|प्रभाग|सेक्टर|ब्लॉक)\s+\d+(?:\s+[\u0900-\u097F]+){0,3})/;
  const devMatch = text.match(devStructuredRegex);
  if (devMatch) {
    const cleaned = cleanLocationCandidate(devMatch[1]);
    if (cleaned) {
      return cleaned;
    }
  }

  return '';
}

export function inferCityAndState(rawText, location, overrideCity = '', overrideState = '') {
  if (overrideCity || overrideState) {
    return {
      city: overrideCity.trim(),
      state: overrideState.trim()
    };
  }

  const combined = `${transliterateIndicText(rawText)} ${location}`.toLowerCase();
  for (const entry of CITY_STATE_DIRECTORY) {
    if (entry.keywords.some((kw) => combined.includes(kw))) {
      return { city: entry.city, state: entry.state };
    }
  }

  if (/\bsector\s+\d+/i.test(combined)) {
    return { city: 'Gurugram', state: 'Haryana' };
  }

  return { city: '', state: '' };
}

function scoreDepartments(rawText) {
  const lower = rawText.toLowerCase();
  const scores = {};
  const labelsByDept = {};
  const matchedKeywords = [];

  for (const [department, entries] of Object.entries(DEPARTMENT_LEXICONS)) {
    let total = 0;
    const labels = [];

    for (const entry of entries) {
      if (containsTerm(lower, entry.term)) {
        total += entry.weight;
        if (!labels.includes(entry.label)) {
          labels.push(entry.label);
        }
        matchedKeywords.push(entry.term);
      }
    }

    scores[department] = Number(total.toFixed(2));
    labelsByDept[department] = labels;
  }

  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [topDept, topScore] = ranked[0];

  const primaryDepartment = topScore > 0 ? topDept : 'Sanitation';
  const secondaryDepartments = ranked
    .slice(1)
    .filter(([, score]) => score >= SECONDARY_DEPARTMENT_THRESHOLD)
    .map(([dept]) => dept);

  return {
    primaryDepartment,
    secondaryDepartments,
    topScore,
    labelsByDept,
    matchedKeywords: [...new Set(matchedKeywords)]
  };
}

function evaluateUrgency(rawText, department) {
  const lower = rawText.toLowerCase();

  for (const ruleGroup of URGENCY_RULES) {
    for (const pattern of ruleGroup.patterns) {
      if (containsTerm(lower, pattern.term)) {
        return {
          urgency: ruleGroup.level,
          urgencyReason: pattern.reason
        };
      }
    }
  }

  if (department === 'Electricity' || department === 'Water Supply') {
    return {
      urgency: 'Medium',
      urgencyReason: 'Essential civic utility disruption requiring timely municipal attention.'
    };
  }

  return {
    urgency: 'Low',
    urgencyReason: 'Standard municipal maintenance request without immediate life-safety risk.'
  };
}

function buildFormalTitle({ department, labelsByDept, location, urgency }) {
  const primaryLabel = labelsByDept[department]?.[0] || `${department} Civic Issue`;
  const urgentPrefix = urgency === 'Critical' ? 'Urgent: ' : '';
  const locationSuffix = location ? ` at ${location}` : '';
  return `${urgentPrefix}${primaryLabel}${locationSuffix}`;
}

function buildFormalDescription({
  department,
  secondaryDepartments,
  labelsByDept,
  location,
  duration,
  urgencyReason,
  transcript
}) {
  const primaryDetails = (labelsByDept[department] || []).slice(0, 2).join(' and ') || `${department.toLowerCase()} fault`;
  const locationPhrase = location ? `at ${location}` : 'at the reported locality (exact landmark pending confirmation)';
  const durationPhrase = duration ? ` for ${duration.toLowerCase().startsWith('since') ? duration.slice(6) : duration}` : '';
  const sincePhrase =
    duration && duration.toLowerCase().startsWith('since')
      ? ` ${duration.toLowerCase()}`
      : durationPhrase;

  const secondaryNote =
    secondaryDepartments.length > 0
      ? ` Secondary civic concern also noted under ${secondaryDepartments.join(', ')}.`
      : '';

  return (
    `Citizen reported a ${department.toLowerCase()} grievance (${primaryDetails.toLowerCase()}) ${locationPhrase}${sincePhrase}. ` +
    `${urgencyReason}${secondaryNote} ` +
    `Requested prompt inspection and resolution by the concerned municipal ward team. ` +
    `Original voice note: "${transcript.trim()}".`
  );
}

function buildReadbackAndFollowUp({
  language,
  department,
  secondaryDepartments,
  location,
  duration,
  urgency,
  missingFields
}) {
  const secEn = secondaryDepartments.length > 0 ? ` along with ${secondaryDepartments.join(' and ')}` : '';
  const secHi = secondaryDepartments.length > 0 ? ` और ${secondaryDepartments.join(' व ')}` : '';

  if (missingFields.includes('location')) {
    if (language === 'en-IN') {
      const followUpPrompt = 'Please share the exact area, ward, or nearby landmark where this issue is happening.';
      return {
        followUpPrompt,
        readbackText: `I understood a ${urgency} priority ${department} complaint${secEn}. However, the location is missing. ${followUpPrompt}`
      };
    }
    if (language === 'mr-IN') {
      const followUpPrompt = 'कृपया ही समस्या कोणत्या भागात, प्रभागात किंवा लँडमार्कजवळ आहे ते सांगा.';
      return {
        followUpPrompt,
        readbackText: `तुमची ${department} तक्रार समजली आहे (प्राधान्य ${urgency}). पण ठिकाणाचे नाव राहिले आहे. ${followUpPrompt}`
      };
    }
    if (language === 'ta-IN') {
      const followUpPrompt = 'தயவுசெய்து இந்த பிரச்சனை எந்த பகுதி, வார்டு அல்லது அடையாளம் அருகில் உள்ளது என்பதைக் கூறவும்.';
      return {
        followUpPrompt,
        readbackText: `உங்கள் ${department} புகார் புரிந்தது (${urgency} முன்னுரிமை). ஆனால் இடம் விடுபட்டுள்ளது. ${followUpPrompt}`
      };
    }
    const followUpPrompt = 'Kripya batayein yeh samasya kis sector, ward ya landmark ke paas ho rahi hai?';
    return {
      followUpPrompt,
      readbackText: `Maine aapki ${department}${secHi} ki shikayat samajh li hai, urgency ${urgency} hai. Lekin jagah ka naam missing hai. ${followUpPrompt}`
    };
  }

  const durationEn = duration ? ` reported for ${duration}` : '';
  const durationHi = duration ? ` (${duration} se)` : '';

  if (language === 'en-IN') {
    return {
      followUpPrompt: '',
      readbackText: `Your ${urgency} priority ${department} complaint${secEn} near ${location}${durationEn} is ready. Say "Confirm" or "Haan submit karo" to file it now.`
    };
  }
  if (language === 'mr-IN') {
    return {
      followUpPrompt: '',
      readbackText: `${location} जवळची तुमची ${department} तक्रार तयार आहे (प्राधान्य ${urgency}). सबमिट करण्यासाठी "होय, सबमिट करा" बोला किंवा बटण दाबा.`
    };
  }
  if (language === 'ta-IN') {
    return {
      followUpPrompt: '',
      readbackText: `${location} அருகிலுள்ள உங்கள் ${department} புகார் தயாராக உள்ளது (${urgency}). சமர்ப்பிக்க "ஆம், சமர்ப்பி" என்று சொல்லவும் அல்லது Confirm தட்டவும்.`
    };
  }

  return {
    followUpPrompt: '',
    readbackText: `Aapki ${department}${secHi} ki shikayat ${location} ke paas${durationHi} taiyar hai, priority ${urgency} rakhi gayi hai. File karne ke liye bolein "Haan, submit karo" ya Submit dabayein.`
  };
}

const VALID_LANGUAGES = new Set(['hi-IN', 'en-IN', 'mr-IN', 'ta-IN']);

export function parseCivicTranscript(transcript, language = 'hi-IN', context = {}) {
  const rawTranscript = String(transcript || '').trim();
  const normalizedLang = VALID_LANGUAGES.has(language) ? language : 'hi-IN';

  if (!rawTranscript) {
    return {
      department: 'Sanitation',
      secondaryDepartments: [],
      location: '',
      city: context.city || '',
      state: context.state || '',
      duration: '',
      urgency: 'Low',
      urgencyReason: 'No transcript provided yet.',
      formalTitle: '',
      formalDescription: '',
      missingFields: ['transcript', 'location'],
      followUpPrompt:
        normalizedLang === 'en-IN'
          ? 'Tap the microphone and describe your civic issue and location.'
          : 'Mic dabakar apni samasya aur jagah ka naam bolein.',
      readbackText: '',
      confidence: 'low',
      detectedKeywords: [],
      routing: routeToAuthority({
        department: 'Sanitation',
        city: context.city,
        state: context.state
      })
    };
  }

  const { primaryDepartment, secondaryDepartments, topScore, labelsByDept, matchedKeywords } =
    scoreDepartments(rawTranscript);
  const location = extractLocation(rawTranscript);
  const duration = extractDuration(rawTranscript);
  const { urgency, urgencyReason } = evaluateUrgency(rawTranscript, primaryDepartment);
  const { city, state } = inferCityAndState(rawTranscript, location, context.city, context.state);

  const missingFields = [];
  if (!location) {
    missingFields.push('location');
  }

  const formalTitle = buildFormalTitle({
    department: primaryDepartment,
    labelsByDept,
    location,
    urgency
  });

  const formalDescription = buildFormalDescription({
    department: primaryDepartment,
    secondaryDepartments,
    labelsByDept,
    location,
    duration,
    urgencyReason,
    transcript: rawTranscript
  });

  const { followUpPrompt, readbackText } = buildReadbackAndFollowUp({
    language: normalizedLang,
    department: primaryDepartment,
    secondaryDepartments,
    location,
    duration,
    urgency,
    missingFields
  });

  const routing = routeToAuthority({
    department: primaryDepartment,
    location,
    city,
    state,
    transcript: rawTranscript,
    urgency
  });

  let confidence = 'low';
  if (topScore >= 3.5 && location) {
    confidence = 'high';
  } else if (topScore >= 2.0) {
    confidence = 'medium';
  }

  return {
    department: primaryDepartment,
    secondaryDepartments,
    location,
    city,
    state,
    duration,
    urgency,
    urgencyReason,
    formalTitle,
    formalDescription,
    missingFields,
    followUpPrompt,
    readbackText,
    confidence,
    detectedKeywords: matchedKeywords,
    routing
  };
}
