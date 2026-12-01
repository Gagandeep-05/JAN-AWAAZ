import { routeToAuthority } from './authorityRouter.js';
import { parseCivicTranscript } from './civicParser.js';
import { DEPARTMENTS, URGENCY_LEVELS } from './lexicons.js';

const LOCAL_NOTICE = 'Local Voice Engine Active (AI API key not set)';

export function isAiConfigured() {
  const key = String(process.env.GEMINI_API_KEY || '').trim();
  if (!key) return false;
  if (/^(your_|placeholder|changeme|none|null)/i.test(key)) return false;
  return true;
}

export function getEngineStatus() {
  const aiConfigured = isAiConfigured();
  return {
    aiConfigured,
    engine: aiConfigured ? 'gemini-enhanced' : 'local-hinglish-v1',
    notice: aiConfigured ? 'Gemini AI Enhanced + Local Fallback Ready' : LOCAL_NOTICE
  };
}

export async function parseWithOptionalAI(transcript, language = 'hi-IN', context = {}) {
  const localParsed = parseCivicTranscript(transcript, language, context);

  if (!isAiConfigured()) {
    return {
      parsed: localParsed,
      engineUsed: 'local-hinglish-v1',
      aiNotice: LOCAL_NOTICE
    };
  }

  const apiKey = String(process.env.GEMINI_API_KEY).trim();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const prompt = [
      'You are an Indian municipal civic grievance classifier supporting Hindi, Hinglish, English, Marathi, and Tamil.',
      `Allowed departments: ${DEPARTMENTS.join(', ')}.`,
      `Allowed urgency levels: ${URGENCY_LEVELS.join(', ')}.`,
      `Input language hint: ${language}.`,
      `Citizen transcript: """${String(transcript || '').trim()}"""`,
      'Return ONLY valid JSON with keys:',
      '{ "department": string, "secondaryDepartments": string[], "location": string, "city": string, "state": string, "duration": string, "urgency": string, "urgencyReason": string, "formalTitle": string, "formalDescription": string, "readbackText": string }'
    ].join('\n');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) {
      throw new Error('Empty Gemini response');
    }

    const aiResult = JSON.parse(rawJson);
    const validDepartment = DEPARTMENTS.includes(aiResult.department)
      ? aiResult.department
      : localParsed.department;
    const validUrgency = URGENCY_LEVELS.includes(aiResult.urgency)
      ? aiResult.urgency
      : localParsed.urgency;
    const validSecondary = Array.isArray(aiResult.secondaryDepartments)
      ? aiResult.secondaryDepartments.filter((d) => DEPARTMENTS.includes(d) && d !== validDepartment)
      : localParsed.secondaryDepartments;

    const mergedLocation =
      typeof aiResult.location === 'string' && aiResult.location.trim()
        ? aiResult.location.trim()
        : localParsed.location;
    const mergedCity =
      context.city ||
      (typeof aiResult.city === 'string' && aiResult.city.trim()) ||
      localParsed.city;
    const mergedState =
      context.state ||
      (typeof aiResult.state === 'string' && aiResult.state.trim()) ||
      localParsed.state;

    const missingFields = mergedLocation ? [] : ['location'];
    const routing = routeToAuthority({
      department: validDepartment,
      location: mergedLocation,
      city: mergedCity,
      state: mergedState,
      transcript,
      urgency: validUrgency
    });

    return {
      parsed: {
        ...localParsed,
        department: validDepartment,
        secondaryDepartments: validSecondary,
        location: mergedLocation,
        city: mergedCity,
        state: mergedState,
        duration:
          typeof aiResult.duration === 'string' && aiResult.duration.trim()
            ? aiResult.duration.trim()
            : localParsed.duration,
        urgency: validUrgency,
        urgencyReason:
          typeof aiResult.urgencyReason === 'string' && aiResult.urgencyReason.trim()
            ? aiResult.urgencyReason.trim()
            : localParsed.urgencyReason,
        formalTitle:
          typeof aiResult.formalTitle === 'string' && aiResult.formalTitle.trim()
            ? aiResult.formalTitle.trim()
            : localParsed.formalTitle,
        formalDescription:
          typeof aiResult.formalDescription === 'string' && aiResult.formalDescription.trim()
            ? aiResult.formalDescription.trim()
            : localParsed.formalDescription,
        readbackText:
          typeof aiResult.readbackText === 'string' && aiResult.readbackText.trim()
            ? aiResult.readbackText.trim()
            : localParsed.readbackText,
        missingFields,
        routing
      },
      engineUsed: 'gemini-enhanced',
      aiNotice: 'Gemini AI Enhanced (with Local Hinglish Guardrails)'
    };
  } catch {
    return {
      parsed: localParsed,
      engineUsed: 'local-hinglish-v1',
      aiNotice: 'Local Voice Engine Active (AI fallback used)'
    };
  } finally {
    clearTimeout(timeout);
  }
}
