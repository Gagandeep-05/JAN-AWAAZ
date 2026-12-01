import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { routeToAuthority } from '../parser/authorityRouter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../../data');
const SEED_FILE = path.join(DATA_DIR, 'seedComplaints.json');
const STORE_FILE = path.join(DATA_DIR, 'complaints.json');

export const ALLOWED_STATUSES = ['Filed', 'Assigned', 'In Progress', 'Resolved'];

const FALLBACK_SEED = [
  {
    id: 'JAW-2026-4102',
    department: 'Electricity',
    secondaryDepartments: [],
    location: 'Sector 18 Main Market',
    city: 'Gurugram',
    state: 'Haryana',
    duration: '4 days',
    urgency: 'High',
    urgencyReason: 'Unlit public market corridor causing pedestrian and commuter safety risks after dark.',
    formalTitle: 'Non-functional street lighting near Sector 18 Main Market',
    formalDescription:
      'Multiple street lights along the main approach road of Sector 18 Main Market have been non-functional for 4 days.',
    transcript:
      'Sector 18 main market mein char din se streetlights band padi hain, raat ko bahut andhera rehta hai.',
    language: 'hi-IN',
    status: 'Assigned',
    assignedOfficer: 'R. K. Sharma (JE Electrical)',
    reporterName: 'Ramesh Verma',
    reporterPhone: '9811004102',
    escalated: false,
    upvotes: 19,
    createdAt: '2026-11-29T14:20:00.000Z',
    routing: routeToAuthority({
      department: 'Electricity',
      location: 'Sector 18 Main Market',
      city: 'Gurugram',
      state: 'Haryana',
      urgency: 'High'
    }),
    timeline: [
      {
        status: 'Filed',
        label: 'Complaint Filed via Voice',
        actor: 'Ramesh Verma (Citizen)',
        note: 'Voice transcript structured into municipal ticket.',
        timestamp: '2026-11-29T14:20:00.000Z'
      },
      {
        status: 'Assigned',
        label: 'Assigned to Ward Field Engineer',
        actor: 'MCG Control Room',
        note: 'Assigned to R. K. Sharma (JE Electrical).',
        timestamp: '2026-11-30T09:15:00.000Z'
      }
    ]
  }
];

let writeQueue = Promise.resolve();

function serializeWrite(fn) {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => {});
  return next;
}

function maskPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 4) return '';
  return `${'*'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

function sanitizePublicComplaint(item) {
  return {
    ...item,
    reporterPhone: maskPhone(item.reporterPhone)
  };
}

async function readSeedComplaints() {
  try {
    const raw = await fs.readFile(SEED_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback if seed file missing
  }
  return structuredClone(FALLBACK_SEED);
}

async function writeComplaintsFile(complaints) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${STORE_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(complaints, null, 2), 'utf8');
  await fs.rename(tempFile, STORE_FILE);
}

async function ensureStoreFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(STORE_FILE);
    const content = await fs.readFile(STORE_FILE, 'utf8');
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed)) {
      throw new Error('Invalid store format');
    }
  } catch {
    const seed = await readSeedComplaints();
    await writeComplaintsFile(seed);
  }
}

async function readComplaintsFile() {
  await ensureStoreFile();
  const raw = await fs.readFile(STORE_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

function generateTrackingId(existingIds) {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const code = Math.floor(1000 + Math.random() * 9000);
    const id = `JAW-${year}-${code}`;
    if (!existingIds.has(id)) {
      return id;
    }
  }
  return `JAW-${year}-${Date.now().toString().slice(-4)}`;
}

const LOCATION_STOP_WORDS = new Set([
  'near', 'at', 'in', 'on', 'road', 'marg', 'market', 'nagar', 'colony', 'block', 'main', 'the', 'and'
]);

function extractSignificantTokens(location) {
  return String(location || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 2 && !LOCATION_STOP_WORDS.has(token));
}

export async function findPotentialDuplicates({ department, location }) {
  if (!department || !location) return [];
  const targetTokens = extractSignificantTokens(location);
  if (targetTokens.length === 0) return [];

  const all = await readComplaintsFile();
  return all
    .filter((item) => {
      if (item.status === 'Resolved') return false;
      if (item.department !== department) return false;
      const itemTokens = extractSignificantTokens(item.location);
      const overlap = targetTokens.filter((t) => itemTokens.includes(t));
      return overlap.length >= Math.min(2, targetTokens.length);
    })
    .slice(0, 2)
    .map(sanitizePublicComplaint);
}

export async function listComplaints({
  department = '',
  status = '',
  search = '',
  phone = '',
  state = ''
} = {}) {
  const all = await readComplaintsFile();
  const sorted = [...all].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const departmentCounts = {
    All: sorted.length,
    Electricity: 0,
    Sanitation: 0,
    Roads: 0,
    'Water Supply': 0,
    Drainage: 0
  };

  const stats = {
    total: sorted.length,
    filed: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    critical: 0
  };

  for (const item of sorted) {
    if (Object.prototype.hasOwnProperty.call(departmentCounts, item.department)) {
      departmentCounts[item.department] += 1;
    }
    if (item.status === 'Filed') stats.filed += 1;
    if (item.status === 'Assigned') stats.assigned += 1;
    if (item.status === 'In Progress') stats.inProgress += 1;
    if (item.status === 'Resolved') stats.resolved += 1;
    if (item.urgency === 'Critical' && item.status !== 'Resolved') stats.critical += 1;
  }

  const normalizedDept = String(department).trim();
  const normalizedStatus = String(status).trim();
  const normalizedState = String(state).trim().toLowerCase();
  const normalizedPhone = String(phone).replace(/\D/g, '');
  const query = String(search).trim().toLowerCase();

  const filtered = sorted.filter((item) => {
    if (normalizedDept && normalizedDept !== 'All') {
      const matchesPrimary = item.department === normalizedDept;
      const matchesSecondary =
        Array.isArray(item.secondaryDepartments) &&
        item.secondaryDepartments.includes(normalizedDept);
      if (!matchesPrimary && !matchesSecondary) {
        return false;
      }
    }
    if (normalizedStatus && normalizedStatus !== 'All' && item.status !== normalizedStatus) {
      return false;
    }
    if (normalizedState && String(item.state || '').toLowerCase() !== normalizedState) {
      return false;
    }
    if (normalizedPhone) {
      const itemDigits = String(item.reporterPhone || '').replace(/\D/g, '');
      if (!itemDigits || !itemDigits.endsWith(normalizedPhone.slice(-10))) {
        return false;
      }
    }
    if (query) {
      const haystack = [
        item.id,
        item.department,
        item.location,
        item.city,
        item.state,
        item.formalTitle,
        item.formalDescription,
        item.transcript,
        item.routing?.authorityName
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  return {
    complaints: filtered.map(sanitizePublicComplaint),
    total: sorted.length,
    departmentCounts,
    stats
  };
}

export async function getComplaintById(id) {
  const all = await readComplaintsFile();
  const found = all.find((item) => item.id.toUpperCase() === String(id).trim().toUpperCase());
  return found ? sanitizePublicComplaint(found) : null;
}

export async function createComplaint(payload) {
  return serializeWrite(async () => {
    const all = await readComplaintsFile();
    const existingIds = new Set(all.map((item) => item.id));
    const id = generateTrackingId(existingIds);
    const now = new Date().toISOString();

    const city = String(payload.city || '').trim();
    const state = String(payload.state || '').trim();
    const location = String(payload.location || 'Location Pending Verification').trim();
    const routing =
      payload.routing && payload.routing.authorityName
        ? payload.routing
        : routeToAuthority({
            department: payload.department,
            location,
            city,
            state,
            transcript: payload.transcript || '',
            urgency: payload.urgency || 'Medium'
          });

    const reporterName = String(payload.reporterName || 'Citizen (Guest)').trim();
    const reporterPhone = String(payload.reporterPhone || '').replace(/\D/g, '').slice(-10);

    const safePhoto =
      typeof payload.photoDataUrl === 'string' &&
      payload.photoDataUrl.startsWith('data:image/') &&
      payload.photoDataUrl.length <= 450000
        ? payload.photoDataUrl
        : '';

    const record = {
      id,
      department: payload.department,
      secondaryDepartments: Array.isArray(payload.secondaryDepartments)
        ? payload.secondaryDepartments.filter((d) => d && d !== payload.department)
        : [],
      location,
      city: city || routing.city || '',
      state: state || routing.state || '',
      geo: payload.geo && typeof payload.geo.lat === 'number' ? payload.geo : null,
      duration: String(payload.duration || 'Recently reported').trim(),
      urgency: payload.urgency || 'Medium',
      urgencyReason: String(
        payload.urgencyReason || 'Standard civic grievance requiring municipal inspection.'
      ).trim(),
      formalTitle: String(payload.formalTitle).trim(),
      formalDescription: String(payload.formalDescription || payload.formalTitle).trim(),
      transcript: String(payload.transcript || '').trim(),
      language: ['hi-IN', 'en-IN', 'mr-IN', 'ta-IN'].includes(payload.language)
        ? payload.language
        : 'hi-IN',
      status: 'Filed',
      assignedOfficer: 'Pending Ward Assignment',
      reporterName,
      reporterPhone,
      photoDataUrl: safePhoto,
      escalated: false,
      upvotes: 1,
      createdAt: now,
      routing,
      timeline: [
        {
          status: 'Filed',
          label: 'Complaint Filed via JanAwaaz Voice',
          actor: reporterName,
          note: `Captured in ${payload.language || 'hi-IN'} and structured automatically.`,
          timestamp: now
        },
        {
          status: 'Routed',
          label: `Auto-Routed to ${routing.authorityName}`,
          actor: 'JanAwaaz Authority Router',
          note: `${routing.departmentWing} • Target SLA: ${routing.slaHours} hours (${routing.jurisdiction}).`,
          timestamp: now
        }
      ]
    };

    all.unshift(record);
    await writeComplaintsFile(all);
    return sanitizePublicComplaint(record);
  });
}

export async function upvoteComplaint(id) {
  return serializeWrite(async () => {
    const all = await readComplaintsFile();
    const index = all.findIndex((item) => item.id.toUpperCase() === String(id).trim().toUpperCase());
    if (index === -1) {
      return null;
    }
    const updated = {
      ...all[index],
      upvotes: (Number(all[index].upvotes) || 0) + 1
    };
    all[index] = updated;
    await writeComplaintsFile(all);
    return sanitizePublicComplaint(updated);
  });
}

export async function updateComplaintStatus(
  id,
  { status, assignedOfficer, officerNote, actor = 'Ward Nodal Officer' } = {}
) {
  if (!ALLOWED_STATUSES.includes(status)) {
    throw new Error(`Invalid status. Allowed: ${ALLOWED_STATUSES.join(', ')}`);
  }

  return serializeWrite(async () => {
    const all = await readComplaintsFile();
    const index = all.findIndex((item) => item.id.toUpperCase() === String(id).trim().toUpperCase());
    if (index === -1) {
      return null;
    }

    const existing = all[index];
    const nextOfficer =
      typeof assignedOfficer === 'string' && assignedOfficer.trim()
        ? assignedOfficer.trim()
        : existing.assignedOfficer || 'Ward Field Engineer';

    const defaultNotes = {
      Filed: 'Reopened for re-inspection by officer.',
      Assigned: `Assigned to ${nextOfficer} for field action.`,
      'In Progress': `Field inspection and repair work underway by ${nextOfficer}.`,
      Resolved: `Issue resolved and closed by ${nextOfficer}.`
    };

    const nextTimeline = Array.isArray(existing.timeline) ? [...existing.timeline] : [];
    nextTimeline.push({
      status,
      label:
        status === 'Resolved'
          ? 'Issue Resolved & Closed'
          : status === 'In Progress'
            ? 'Field Repair In Progress'
            : status === 'Assigned'
              ? `Assigned to ${nextOfficer}`
              : 'Status Updated to Filed',
      actor: String(actor).trim() || 'Ward Nodal Officer',
      note: (typeof officerNote === 'string' && officerNote.trim()) || defaultNotes[status],
      timestamp: new Date().toISOString()
    });

    const updated = {
      ...existing,
      status,
      assignedOfficer: nextOfficer,
      timeline: nextTimeline
    };

    all[index] = updated;
    await writeComplaintsFile(all);
    return sanitizePublicComplaint(updated);
  });
}

export async function escalateComplaint(id, { reason = '', actor = 'Citizen' } = {}) {
  return serializeWrite(async () => {
    const all = await readComplaintsFile();
    const index = all.findIndex((item) => item.id.toUpperCase() === String(id).trim().toUpperCase());
    if (index === -1) {
      return null;
    }

    const existing = all[index];
    const escalationTarget =
      existing.routing?.escalationOfficer || 'Senior Municipal Grievance Officer';
    const nextTimeline = Array.isArray(existing.timeline) ? [...existing.timeline] : [];

    nextTimeline.push({
      status: 'Escalated',
      label: `Escalated to ${escalationTarget}`,
      actor: String(actor).trim() || 'Citizen',
      note:
        String(reason).trim() ||
        'Citizen requested priority escalation due to pending resolution.',
      timestamp: new Date().toISOString()
    });

    const updated = {
      ...existing,
      escalated: true,
      urgency: existing.urgency === 'Low' ? 'Medium' : existing.urgency,
      timeline: nextTimeline
    };

    all[index] = updated;
    await writeComplaintsFile(all);
    return sanitizePublicComplaint(updated);
  });
}
