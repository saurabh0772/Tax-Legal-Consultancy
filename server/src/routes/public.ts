import { Router } from 'express';
import crypto from 'node:crypto';
import { getDb, queryAll, queryOne, runSql } from '../db.js';
import { consultationSchema, newsletterSchema } from '../validation.js';

export const publicRouter = Router();

interface RawService {
  id: number;
  slug: string;
  category: 'taxation' | 'accounting' | 'legal';
  title: string;
  short_description: string;
  full_description: string;
  deliverables_json: string;
  documents_json: string;
  turnaround: string;
  featured: number;
  sort_order: number;
}

publicRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'klyvanta-api', timestamp: new Date().toISOString() });
});

publicRouter.get('/services', async (req, res) => {
  try {
    const db = await getDb();
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const rows =
      category && ['taxation', 'accounting', 'legal'].includes(category)
        ? queryAll<RawService>(
            db,
            'SELECT * FROM services WHERE category = ? ORDER BY sort_order ASC',
            [category]
          )
        : queryAll<RawService>(db, 'SELECT * FROM services ORDER BY sort_order ASC');

    const services = rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      category: r.category,
      title: r.title,
      shortDescription: r.short_description,
      fullDescription: r.full_description,
      deliverables: JSON.parse(r.deliverables_json) as string[],
      documents: JSON.parse(r.documents_json) as string[],
      turnaround: r.turnaround,
      featured: Boolean(r.featured),
    }));

    res.json({ services });
  } catch (err) {
    console.error('Error fetching services:', err);
    res.status(500).json({ error: 'Unable to load services' });
  }
});

publicRouter.get('/articles', async (_req, res) => {
  try {
    const db = await getDb();
    const rows = queryAll<{
      id: number;
      slug: string;
      category: string;
      title: string;
      excerpt: string;
      content: string;
      author: string;
      read_time: string;
      published_at: string;
    }>(db, 'SELECT * FROM articles ORDER BY published_at DESC');

    res.json({
      articles: rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        category: r.category,
        title: r.title,
        excerpt: r.excerpt,
        content: r.content,
        author: r.author,
        readTime: r.read_time,
        publishedAt: r.published_at,
      })),
    });
  } catch (err) {
    console.error('Error fetching articles:', err);
    res.status(500).json({ error: 'Unable to load articles' });
  }
});

publicRouter.get('/faqs', async (_req, res) => {
  try {
    const db = await getDb();
    const rows = queryAll<{
      id: number;
      category: string;
      question: string;
      answer: string;
    }>(db, 'SELECT id, category, question, answer FROM faqs ORDER BY sort_order ASC');

    res.json({ faqs: rows });
  } catch (err) {
    console.error('Error fetching FAQs:', err);
    res.status(500).json({ error: 'Unable to load FAQs' });
  }
});

publicRouter.post('/consultations', async (req, res) => {
  const parsed = consultationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please check the highlighted fields.',
      issues: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const db = await getDb();
    const data = parsed.data;
    const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
    const year = new Date().getFullYear();
    const referenceCode = `KLV-${year}-${rand}`;

    runSql(
      db,
      `INSERT INTO consultations
        (reference_code, full_name, email, phone, entity_type, service_category, service_name, preferred_date, preferred_mode, message, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
      [
        referenceCode,
        data.fullName,
        data.email.toLowerCase(),
        data.phone,
        data.entityType,
        data.serviceCategory,
        data.serviceName || '',
        data.preferredDate || '',
        data.preferredMode,
        data.message,
      ]
    );

    res.status(201).json({
      referenceCode,
      status: 'new',
      message: 'Your consultation request has been received. Our team will reach out shortly.',
    });
  } catch (err) {
    console.error('Error creating consultation:', err);
    res.status(500).json({ error: 'Unable to save consultation request right now.' });
  }
});

publicRouter.get('/consultations/status/:refCode', async (req, res) => {
  const refCode = req.params.refCode.trim().toUpperCase();
  if (!/^KLV-\d{4}-[A-F0-9]{6}$/.test(refCode)) {
    res.status(400).json({ error: 'Invalid reference code format (e.g. KLV-2026-A1B2C3).' });
    return;
  }

  try {
    const db = await getDb();
    const row = queryOne<{
      reference_code: string;
      service_category: string;
      service_name: string;
      entity_type: string;
      preferred_date: string;
      preferred_mode: string;
      status: string;
      created_at: string;
    }>(
      db,
      `SELECT reference_code, service_category, service_name, entity_type, preferred_date, preferred_mode, status, created_at
       FROM consultations WHERE reference_code = ?`,
      [refCode]
    );

    if (!row) {
      res.status(404).json({ error: 'No booking found with that reference code.' });
      return;
    }

    res.json({
      booking: {
        referenceCode: row.reference_code,
        serviceCategory: row.service_category,
        serviceName: row.service_name,
        entityType: row.entity_type,
        preferredDate: row.preferred_date,
        preferredMode: row.preferred_mode,
        status: row.status,
        createdAt: row.created_at,
      },
    });
  } catch (err) {
    console.error('Error checking status:', err);
    res.status(500).json({ error: 'Unable to look up booking status.' });
  }
});

publicRouter.post('/newsletter', async (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  try {
    const db = await getDb();
    const email = parsed.data.email.toLowerCase();
    const exists = queryOne(db, 'SELECT id FROM newsletter_subscribers WHERE email = ?', [email]);
    if (exists) {
      res.json({ message: 'You are already subscribed to Klyvanta tax & legal updates.' });
      return;
    }

    runSql(db, 'INSERT INTO newsletter_subscribers (email) VALUES (?)', [email]);
    res.status(201).json({ message: 'Subscribed! You will receive key tax & legal compliance updates.' });
  } catch (err) {
    console.error('Error subscribing newsletter:', err);
    res.status(500).json({ error: 'Unable to subscribe right now.' });
  }
});
