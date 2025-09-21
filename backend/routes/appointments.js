import express from 'express';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import tz from 'dayjs/plugin/timezone.js';
import isoWeek from 'dayjs/plugin/isoWeek.js';
import Appointment from '../models/Appointment.js';
import { decodeCandidateFromReq } from '../utils/candidateAuth.js';

dayjs.extend(utc);
dayjs.extend(tz);
dayjs.extend(isoWeek);

const router = express.Router();
const TZ = 'Europe/Zurich';

// ---------- slots (inchangé) ----------
function buildSlots(weekStartISO) {
  const start = weekStartISO ? dayjs.tz(weekStartISO, TZ).startOf('day') : dayjs().tz(TZ).startOf('isoWeek');
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = start.add(i, 'day');
    const slots = [];
    const ranges = [
      { h1: 8, m1: 0, h2: 12, m2: 0 },
      { h1: 14, m1: 0, h2: 17, m2: 0 },
    ];
    ranges.forEach(r => {
      let cur = d.hour(r.h1).minute(r.m1).second(0).millisecond(0);
      const end = d.hour(r.h2).minute(r.m2).second(0).millisecond(0);
      while (cur.isBefore(end) || cur.isSame(end)) {
        slots.push({ iso: cur.toDate(), label: cur.format('HH:mm') });
        cur = cur.add(30, 'minute');
      }
    });
    days.push({ date: d.format('YYYY-MM-DD'), slots });
  }
  return { start: start.format('YYYY-MM-DD'), days };
}

router.get('/appointments/slots', async (req, res) => {
  const start = req.query.start;
  const data = buildSlots(start);

  const booked = await Appointment.find({
    datetime: {
      $gte: dayjs.tz(data.start, TZ).toDate(),
      $lte: dayjs.tz(data.start, TZ).add(6, 'day').toDate(),
    },
    status: { $ne: 'cancelled' },
  }).select('datetime status');

  const now = dayjs().tz(TZ);
  const takenSet = new Set(booked.map(b => dayjs(b.datetime).tz(TZ).format('YYYY-MM-DD HH:mm')));

  data.days.forEach(day => {
    day.slots = day.slots.filter(s => {
      const key = dayjs(s.iso).tz(TZ).format('YYYY-MM-DD HH:mm');
      const isPast = dayjs(s.iso).tz(TZ).isBefore(now);
      return !isPast && !takenSet.has(key);
    });
  });

  res.json(data);
});

// ---------- lecture RDV candidat (ajouté, robuste) ----------
function buildCandidateQueryFromPayload(decoded) {
  if (!decoded) return null;
  const or = [];
  const id = decoded._id || decoded.id || decoded.candidateId;
  if (id && Appointment.schema.path('candidate')) or.push({ candidate: id });
  if (decoded.email && Appointment.schema.path('email')) or.push({ email: decoded.email });
  const phone = decoded.phone || decoded.tel || decoded.phoneNumber;
  if (phone && Appointment.schema.path('phone')) or.push({ phone });
  return or.length ? { $or: or } : null;
}

// GET /api/candidate/appointments
// GET /api/appointments/mine
// GET /api/appointments?me=1
router.get(['/candidate/appointments', '/appointments/mine', '/appointments'], async (req, res) => {
  try {
    if (req.path === '/appointments' && !('me' in req.query)) {
      return res.status(404).json({ error: 'Not found' });
    }
    const decoded = decodeCandidateFromReq(req);
    if (!decoded) return res.json([]); // pas connecté => liste vide

    const query = buildCandidateQueryFromPayload(decoded);
    if (!query) return res.json([]);

    const appts = await Appointment.find(query).sort({ datetime: 1 }).lean();
    return res.json(appts);
  } catch (err) {
    console.error('GET candidate appointments error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ---------- création RDV (inchangé + rattachement candidat si connecté) ----------
router.post('/appointments', async (req, res) => {
  const { name, phone, datetime } = req.body || {};
  if (!name || !datetime) return res.status(400).json({ ok: false, error: 'Missing fields' });

  const dt = dayjs(datetime);
  if (!dt.isValid()) return res.status(400).json({ ok: false, error: 'Invalid datetime' });

  const exists = await Appointment.findOne({
    datetime: dt.toDate(),
    status: { $in: ['pending', 'confirmed'] },
  });
  if (exists) return res.status(409).json({ ok: false, error: 'Slot already taken' });

  const payload = { name, phone: phone || '', datetime: dt.toDate(), status: 'pending' };

  // ⬇️ rattache au candidat si le token est présent (header OU cookie)
  const decoded = decodeCandidateFromReq(req);
  if (decoded) {
    const id = decoded._id || decoded.id || decoded.candidateId;
    if (id && Appointment.schema.path('candidate')) payload.candidate = id;
    if (decoded.email && Appointment.schema.path('email') && !payload.email) payload.email = decoded.email;
  }

  const a = await Appointment.create(payload);
  res.json({ ok: true, appointment: a });
});

export default router;

