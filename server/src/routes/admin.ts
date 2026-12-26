import { Router } from 'express';
import { getDb, queryAll, queryOne, runSql } from '../db.js';
import { createToken, requireAdmin, verifyPassword, type AuthedRequest } from '../auth.js';
import { adminLoginSchema, updateConsultationSchema } from '../validation.js';

export const adminRouter = Router();

adminRouter.post('/login', async (req, res) => {
  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter email and password.' });
    return;
  }

  try {
    const db = await getDb();
    const email = parsed.data.email.toLowerCase();
    const user = queryOne<{
      id: number;
      email: string;
      name: string;
      password_hash: string;
      role: string;
    }>(db, 'SELECT id, email, name, password_hash, role FROM admin_users WHERE email = ?', [email]);

    if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const token = createToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'Authentication service unavailable.' });
  }
});

adminRouter.get('/me', requireAdmin, (req: AuthedRequest, res) => {
  res.json({ user: req.admin });
});

adminRouter.get('/stats', requireAdmin, async (_req, res) => {
  try {
    const db = await getDb();
    const total = queryOne<{ cnt: number }>(db, 'SELECT COUNT(*) as cnt FROM consultations')?.cnt ?? 0;
    const newCount = queryOne<{ cnt: number }>(db, "SELECT COUNT(*) as cnt FROM consultations WHERE status = 'new'")?.cnt ?? 0;
    const contacted = queryOne<{ cnt: number }>(db, "SELECT COUNT(*) as cnt FROM consultations WHERE status = 'contacted'")?.cnt ?? 0;
    const scheduled = queryOne<{ cnt: number }>(db, "SELECT COUNT(*) as cnt FROM consultations WHERE status = 'scheduled'")?.cnt ?? 0;
    const closed = queryOne<{ cnt: number }>(db, "SELECT COUNT(*) as cnt FROM consultations WHERE status = 'closed'")?.cnt ?? 0;
    const subscribers = queryOne<{ cnt: number }>(db, 'SELECT COUNT(*) as cnt FROM newsletter_subscribers')?.cnt ?? 0;

    res.json({
      stats: { total, new: newCount, contacted, scheduled, closed, subscribers },
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Unable to load dashboard stats.' });
  }
});

adminRouter.get('/consultations', requireAdmin, async (req, res) => {
  try {
    const db = await getDb();
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const rows =
      status && ['new', 'contacted', 'scheduled', 'closed'].includes(status)
        ? queryAll(
            db,
            'SELECT * FROM consultations WHERE status = ? ORDER BY created_at DESC, id DESC',
            [status]
          )
        : queryAll(db, 'SELECT * FROM consultations ORDER BY created_at DESC, id DESC');

    res.json({
      consultations: rows.map((r) => ({
        id: r.id,
        referenceCode: r.reference_code,
        fullName: r.full_name,
        email: r.email,
        phone: r.phone,
        entityType: r.entity_type,
        serviceCategory: r.service_category,
        serviceName: r.service_name,
        preferredDate: r.preferred_date,
        preferredMode: r.preferred_mode,
        message: r.message,
        status: r.status,
        adminNotes: r.admin_notes,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      })),
    });
  } catch (err) {
    console.error('Consultations list error:', err);
    res.status(500).json({ error: 'Unable to load consultations.' });
  }
});

adminRouter.patch('/consultations/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid consultation ID.' });
    return;
  }

  const parsed = updateConsultationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid update payload.' });
    return;
  }

  try {
    const db = await getDb();
    const existing = queryOne<{ id: number; status: string; admin_notes: string }>(
      db,
      'SELECT id, status, admin_notes FROM consultations WHERE id = ?',
      [id]
    );
    if (!existing) {
      res.status(404).json({ error: 'Consultation not found.' });
      return;
    }

    const nextStatus = parsed.data.status ?? existing.status;
    const nextNotes = parsed.data.adminNotes ?? existing.admin_notes;

    runSql(
      db,
      "UPDATE consultations SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?",
      [nextStatus, nextNotes, id]
    );

    res.json({ success: true, id, status: nextStatus, adminNotes: nextNotes });
  } catch (err) {
    console.error('Consultation update error:', err);
    res.status(500).json({ error: 'Unable to update consultation.' });
  }
});

adminRouter.delete('/consultations/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid consultation ID.' });
    return;
  }

  try {
    const db = await getDb();
    runSql(db, 'DELETE FROM consultations WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Consultation delete error:', err);
    res.status(500).json({ error: 'Unable to delete consultation.' });
  }
});

adminRouter.get('/newsletter', requireAdmin, async (_req, res) => {
  try {
    const db = await getDb();
    const rows = queryAll(
      db,
      'SELECT id, email, created_at FROM newsletter_subscribers ORDER BY created_at DESC, id DESC'
    );
    res.json({
      subscribers: rows.map((r) => ({
        id: r.id,
        email: r.email,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    console.error('Newsletter list error:', err);
    res.status(500).json({ error: 'Unable to load subscribers.' });
  }
});
