import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCivicTranscript } from '../src/parser/civicParser.js';
import { parseWithOptionalAI } from '../src/parser/aiEnhancer.js';
import { routeToAuthority } from '../src/parser/authorityRouter.js';

test('1. Hinglish multi-issue complaint extracts primary Electricity, secondary Sanitation, location, and duration', () => {
  const result = parseCivicTranscript(
    'Sector 14 market ke paas teen din se streetlight kharab hai aur kachra jama hai',
    'hi-IN'
  );

  assert.equal(result.department, 'Electricity');
  assert.ok(result.secondaryDepartments.includes('Sanitation'));
  assert.match(result.location, /Sector 14 Market/i);
  assert.equal(result.duration, '3 days');
  assert.equal(result.missingFields.length, 0);
  assert.ok(result.formalTitle.length > 10);
  assert.ok(result.readbackText.includes('Sector 14 Market'));
  assert.equal(result.routing.state, 'Haryana');
});

test('2. Devanagari Hindi pipeline burst classifies as Water Supply (not Roads) and transliterates location', () => {
  const result = parseCivicTranscript(
    'वार्ड 12 नेहरू नगर में कल रात से पानी की पाइपलाइन फटी है और पूरा सड़क पर पानी भरा है',
    'hi-IN'
  );

  assert.equal(result.department, 'Water Supply');
  assert.match(result.location, /Ward 12/i);
  assert.match(result.location, /Nehru Nagar/i);
  assert.equal(result.duration, 'Since last night');
  assert.ok(['High', 'Critical'].includes(result.urgency));
});

test('3. English urgent pothole near school classifies as Roads with Critical urgency and 2 weeks duration', () => {
  const result = parseCivicTranscript(
    'Huge dangerous pothole near St. Mary School MG Road for 2 weeks causing bike accidents',
    'en-IN'
  );

  assert.equal(result.department, 'Roads');
  assert.match(result.location, /St\. Mary School/i);
  assert.equal(result.duration, '2 weeks');
  assert.equal(result.urgency, 'Critical');
  assert.equal(result.missingFields.length, 0);
});

test('4. Missing location triggers targeted follow-up prompt and missingFields entry', () => {
  const result = parseCivicTranscript(
    'Char din se naali jaam hai aur bahut badbu aa rahi hai',
    'hi-IN'
  );

  assert.equal(result.department, 'Drainage');
  assert.equal(result.location, '');
  assert.equal(result.duration, '4 days');
  assert.ok(result.missingFields.includes('location'));
  assert.ok(result.followUpPrompt.length > 10);
});

test('5. Critical electrical sparking hazard elevates urgency to Critical', () => {
  const result = parseCivicTranscript(
    'Sector 8 park ke bahar transformer se sparking ho rahi hai aur taar toot gaya hai',
    'hi-IN'
  );

  assert.equal(result.department, 'Electricity');
  assert.match(result.location, /Sector 8 Park/i);
  assert.equal(result.urgency, 'Critical');
});

test('6. Readback language switches cleanly between hi-IN and en-IN and zero-key fallback works', async () => {
  const hiResult = parseCivicTranscript(
    'Lajpat Nagar mein 5 din se kachra jama hai',
    'hi-IN'
  );
  const enResult = parseCivicTranscript(
    'Lajpat Nagar mein 5 din se kachra jama hai',
    'en-IN'
  );

  assert.match(hiResult.readbackText, /Haan, submit karo/i);
  assert.match(enResult.readbackText, /Confirm/i);

  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const aiFallback = await parseWithOptionalAI('Sector 14 market ke paas streetlight kharab hai', 'hi-IN');
  if (originalKey !== undefined) {
    process.env.GEMINI_API_KEY = originalKey;
  }

  assert.equal(aiFallback.engineUsed, 'local-hinglish-v1');
  assert.match(aiFallback.aiNotice, /Local Voice Engine/i);
});

test('7. Marathi complaint extracts Electricity + Sanitation, Pune/Maharashtra routing, and 3 days', () => {
  const result = parseCivicTranscript(
    'पुणे शिवाजीनगर मध्ये तीन दिवसांपासून स्ट्रीटलाइट बंद आहे आणि कचरा साचला आहे',
    'mr-IN'
  );

  assert.equal(result.department, 'Electricity');
  assert.ok(result.secondaryDepartments.includes('Sanitation'));
  assert.match(result.location, /Pune Shivajinagar/i);
  assert.equal(result.duration, '3 days');
  assert.equal(result.city, 'Pune');
  assert.equal(result.state, 'Maharashtra');
  assert.match(result.routing.authorityName, /Aaple Sarkar/i);
  assert.match(result.readbackText, /सबमिट करा/);
});

test('8. Tamil complaint extracts Water Supply, Chennai/Tamil Nadu routing, and 2 days', () => {
  const result = parseCivicTranscript(
    'சென்னை அண்ணா நகர் அருகே இரண்டு நாட்களாக குடிநீர் குழாய் உடைந்துள்ளது',
    'ta-IN'
  );

  assert.equal(result.department, 'Water Supply');
  assert.match(result.location, /Chennai Anna Nagar/i);
  assert.equal(result.duration, '2 days');
  assert.equal(result.city, 'Chennai');
  assert.equal(result.state, 'Tamil Nadu');
  assert.match(result.routing.authorityName, /TN CM Helpline/i);
  assert.match(result.readbackText, /சமர்ப்பி/);
});

test('9. Central / CPGRAMS triggers route to DARPG Central Portal with SLA and escalation officer', () => {
  const result = parseCivicTranscript(
    'National Highway NH-48 toll plaza near Manesar has dangerous broken road and no lights for 5 days',
    'en-IN'
  );

  assert.equal(result.routing.jurisdiction, 'Central (CPGRAMS)');
  assert.match(result.routing.authorityName, /CPGRAMS/i);
  assert.equal(result.routing.portalUrl, 'https://pgportal.gov.in');
  assert.ok(result.routing.slaHours <= 24);

  const fallbackRoute = routeToAuthority({ department: 'Roads', urgency: 'Low' });
  assert.equal(fallbackRoute.slaHours, 72);
  assert.ok(fallbackRoute.escalationOfficer.length > 5);
});
