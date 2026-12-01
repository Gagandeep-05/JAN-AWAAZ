import { Router } from 'express';
import { getEngineStatus, parseWithOptionalAI } from '../parser/aiEnhancer.js';
import { SUPPORTED_CITIES } from '../parser/authorityRouter.js';
import { DEPARTMENTS, URGENCY_LEVELS } from '../parser/lexicons.js';
import {
  ALLOWED_STATUSES,
  createComplaint,
  escalateComplaint,
  findPotentialDuplicates,
  getComplaintById,
  listComplaints,
  updateComplaintStatus,
  upvoteComplaint
} from '../store/complaintStore.js';

const router = Router();

router.get('/health', (_req, res) => {
  const status = getEngineStatus();
  res.json({
    status: 'ok',
    ...status,
    supportedLanguages: ['hi-IN', 'en-IN', 'mr-IN', 'ta-IN'],
    timestamp: new Date().toISOString()
  });
});

router.get('/authorities', (_req, res) => {
  res.json({ cities: SUPPORTED_CITIES });
});

router.post('/parse', async (req, res, next) => {
  try {
    const { transcript, language = 'hi-IN', city = '', state = '' } = req.body || {};
    if (typeof transcript !== 'string' || !transcript.trim()) {
      return res.status(400).json({
        error: 'Please provide a non-empty transcript string.'
      });
    }

    const result = await parseWithOptionalAI(transcript, language, { city, state });
    const potentialDuplicates = await findPotentialDuplicates({
      department: result.parsed.department,
      location: result.parsed.location
    });

    return res.json({
      ...result,
      potentialDuplicates
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/complaints', async (req, res, next) => {
  try {
    const { department = '', status = '', search = '', phone = '', state = '' } = req.query;
    const data = await listComplaints({ department, status, search, phone, state });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.get('/complaints/:id', async (req, res, next) => {
  try {
    const item = await getComplaintById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

router.post('/complaints', async (req, res, next) => {
  try {
    const body = req.body || {};
    const department = DEPARTMENTS.includes(body.department) ? body.department : null;
    const urgency = URGENCY_LEVELS.includes(body.urgency) ? body.urgency : 'Medium';
    const formalTitle = typeof body.formalTitle === 'string' ? body.formalTitle.trim() : '';

    if (!department || !formalTitle) {
      return res.status(400).json({
        error: 'Valid department and formalTitle are required.'
      });
    }

    const created = await createComplaint({
      ...body,
      department,
      urgency,
      formalTitle
    });

    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

router.patch('/complaints/:id/upvote', async (req, res, next) => {
  try {
    const updated = await upvoteComplaint(req.params.id);
    if (!updated) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

router.patch('/complaints/:id/status', async (req, res, next) => {
  try {
    const { status, assignedOfficer, officerNote, actor } = req.body || {};
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed: ${ALLOWED_STATUSES.join(', ')}`
      });
    }

    const updated = await updateComplaintStatus(req.params.id, {
      status,
      assignedOfficer,
      officerNote,
      actor
    });
    if (!updated) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

router.post('/complaints/:id/escalate', async (req, res, next) => {
  try {
    const { reason = '', actor = 'Citizen' } = req.body || {};
    const updated = await escalateComplaint(req.params.id, { reason, actor });
    if (!updated) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

export default router;
