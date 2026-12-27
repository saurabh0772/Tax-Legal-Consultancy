// Cloudflare Worker entry for Klyvanta Tax & Legal Consultancy
// Mirrors server/src/routes/public.ts & server/src/routes/admin.ts on D1 SQLite + Web Crypto

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const ALLOWED_ENTITY_TYPES = new Set([
  'Individual / Salaried',
  'Proprietorship',
  'Partnership Firm',
  'Company (Pvt. Ltd. / Ltd.)',
  'LLP',
  'NGO / Trust / Society',
  'Startup / MSME',
]);

const ALLOWED_CATEGORIES = new Set([
  'Taxation & Compliance',
  'Accounting & Business Support',
  'Legal Services',
  'Multiple / Combined Advisory',
]);

const ALLOWED_MODES = new Set([
  'Phone / WhatsApp',
  'Video Call',
  'In-Person Consultation',
  'Email Review',
]);

const ALLOWED_STATUSES = new Set(['new', 'contacted', 'scheduled', 'closed']);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9\s-]+$/;
const NAME_RE = /^[a-zA-Z][a-zA-Z\s.'-]*$/;
const REF_RE = /^KLV-\d{4}-[A-F0-9]{6}$/;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function base64UrlEncode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=');
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function timingSafeEqualBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256Bytes(input) {
  const buf = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  return new Uint8Array(buf);
}

async function hmacSign(secret, data) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  return base64UrlEncode(new Uint8Array(sig));
}

async function createToken(secret, user) {
  const payload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const body = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  const sig = await hmacSign(secret, body);
  return `${body}.${sig}`;
}

async function verifyToken(secret, token) {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = await hmacSign(secret, body);
  if (!timingSafeEqualBytes(encoder.encode(sig), encoder.encode(expectedSig))) {
    return null;
  }
  try {
    const parsed = JSON.parse(decoder.decode(base64UrlDecode(body)));
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function generateReferenceCode() {
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  const year = new Date().getUTCFullYear();
  return `KLV-${year}-${hex}`;
}

function jsonResponse(data, status = 200, corsHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      ...corsHeaders,
    },
  });
}

function getCorsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowedOrigin = env.CLIENT_ORIGIN || '';
  const isCustomDomain =
    origin === 'https://klyvantaconsultancy.com' ||
    origin === 'https://www.klyvantaconsultancy.com';
  const allow = origin && (origin === allowedOrigin || isCustomDomain || origin.endsWith('.workers.dev'))
    ? origin
    : allowedOrigin || '*';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin',
  };
}

async function readJsonBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function validateConsultation(body) {
  if (!body || typeof body !== 'object') return { error: 'Invalid request body.' };
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const entityType = typeof body.entityType === 'string' ? body.entityType.trim() : '';
  const serviceCategory = typeof body.serviceCategory === 'string' ? body.serviceCategory.trim() : '';
  const serviceName = typeof body.serviceName === 'string' ? body.serviceName.trim().slice(0, 160) : '';
  const preferredDate = typeof body.preferredDate === 'string' ? body.preferredDate.trim().slice(0, 40) : '';
  const preferredMode = typeof body.preferredMode === 'string' && body.preferredMode.trim()
    ? body.preferredMode.trim()
    : 'Phone / WhatsApp';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  const issues = {};
  if (fullName.length < 2 || fullName.length > 120 || !NAME_RE.test(fullName)) {
    issues.fullName = ['Please enter a valid full name (letters and spaces only).'];
  }
  if (!EMAIL_RE.test(email) || email.length > 160) {
    issues.email = ['Please enter a valid email address.'];
  }
  const phoneDigits = phone.replace(/\D/g, '');
  if (!PHONE_RE.test(phone)) {
    issues.phone = ['Phone number can contain only digits, spaces, hyphens, and an optional leading +.'];
  } else if (phone.startsWith('+')) {
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      issues.phone = ['Enter a valid international number (10 to 15 digits including country code).'];
    }
  } else if (phoneDigits.length !== 10) {
    issues.phone = ['Please enter a valid 10-digit mobile number (or include country code with +).'];
  }
  if (!ALLOWED_ENTITY_TYPES.has(entityType)) issues.entityType = ['Please select a valid entity type'];
  if (!ALLOWED_CATEGORIES.has(serviceCategory)) issues.serviceCategory = ['Please select a valid practice area'];
  if (!ALLOWED_MODES.has(preferredMode)) issues.preferredMode = ['Please select a valid consultation mode'];
  if (message.length < 10 || message.length > 2000) {
    issues.message = ['Please briefly describe your requirement (at least 10 characters)'];
  }

  if (Object.keys(issues).length > 0) {
    return { error: 'Please check the highlighted fields.', issues };
  }

  return {
    data: { fullName, email, phone, entityType, serviceCategory, serviceName, preferredDate, preferredMode, message },
  };
}

async function requireAdmin(request, env) {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;
  const secret = env.JWT_SECRET;
  if (!secret) return null;
  return verifyToken(secret, token);
}

async function handleApi(request, env, url) {
  const cors = getCorsHeaders(request, env);
  const { pathname } = url;
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }

  try {
    // Health
    if (method === 'GET' && pathname === '/api/health') {
      return jsonResponse(
        { status: 'ok', service: 'klyvanta-api', runtime: 'cloudflare-workers-d1', timestamp: new Date().toISOString() },
        200,
        cors
      );
    }

    // Services
    if (method === 'GET' && pathname === '/api/services') {
      const category = url.searchParams.get('category') || '';
      const stmt =
        category && ['taxation', 'accounting', 'legal'].includes(category)
          ? env.DB.prepare('SELECT * FROM services WHERE category = ? ORDER BY sort_order ASC').bind(category)
          : env.DB.prepare('SELECT * FROM services ORDER BY sort_order ASC');
      const { results } = await stmt.all();
      const services = (results || []).map((r) => ({
        id: r.id,
        slug: r.slug,
        category: r.category,
        title: r.title,
        shortDescription: r.short_description,
        fullDescription: r.full_description,
        deliverables: JSON.parse(r.deliverables_json),
        documents: JSON.parse(r.documents_json),
        turnaround: r.turnaround,
        featured: Boolean(r.featured),
      }));
      return jsonResponse({ services }, 200, cors);
    }

    // Articles
    if (method === 'GET' && pathname === '/api/articles') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM articles ORDER BY published_at DESC'
      ).all();
      const articles = (results || []).map((r) => ({
        id: r.id,
        slug: r.slug,
        category: r.category,
        title: r.title,
        excerpt: r.excerpt,
        content: r.content,
        author: r.author,
        readTime: r.read_time,
        publishedAt: r.published_at,
      }));
      return jsonResponse({ articles }, 200, cors);
    }

    // FAQs
    if (method === 'GET' && pathname === '/api/faqs') {
      const { results } = await env.DB.prepare(
        'SELECT id, category, question, answer FROM faqs ORDER BY sort_order ASC'
      ).all();
      return jsonResponse({ faqs: results || [] }, 200, cors);
    }

    // Create Consultation
    if (method === 'POST' && pathname === '/api/consultations') {
      const body = await readJsonBody(request);
      const checked = validateConsultation(body);
      if (checked.error) {
        return jsonResponse({ error: checked.error, issues: checked.issues }, 400, cors);
      }
      const d = checked.data;
      const referenceCode = generateReferenceCode();
      await env.DB.prepare(
        `INSERT INTO consultations
          (reference_code, full_name, email, phone, entity_type, service_category, service_name, preferred_date, preferred_mode, message, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`
      )
        .bind(
          referenceCode,
          d.fullName,
          d.email,
          d.phone,
          d.entityType,
          d.serviceCategory,
          d.serviceName,
          d.preferredDate,
          d.preferredMode,
          d.message
        )
        .run();

      return jsonResponse(
        {
          referenceCode,
          status: 'new',
          message: 'Your consultation request has been received. Our team will reach out shortly.',
        },
        201,
        cors
      );
    }

    // Lookup Consultation Status
    if (method === 'GET' && pathname.startsWith('/api/consultations/status/')) {
      const refCode = decodeURIComponent(pathname.slice('/api/consultations/status/'.length)).trim().toUpperCase();
      if (!REF_RE.test(refCode)) {
        return jsonResponse({ error: 'Invalid reference code format (e.g. KLV-2026-A1B2C3).' }, 400, cors);
      }
      const row = await env.DB.prepare(
        `SELECT reference_code, service_category, service_name, entity_type, preferred_date, preferred_mode, status, created_at
         FROM consultations WHERE reference_code = ?`
      )
        .bind(refCode)
        .first();

      if (!row) {
        return jsonResponse({ error: 'No booking found with that reference code.' }, 404, cors);
      }
      return jsonResponse(
        {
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
        },
        200,
        cors
      );
    }

    // Newsletter Subscribe
    if (method === 'POST' && pathname === '/api/newsletter') {
      const body = await readJsonBody(request);
      const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (!EMAIL_RE.test(email) || email.length > 160) {
        return jsonResponse({ error: 'Please enter a valid email address.' }, 400, cors);
      }
      const exists = await env.DB.prepare('SELECT id FROM newsletter_subscribers WHERE email = ?')
        .bind(email)
        .first();
      if (exists) {
        return jsonResponse({ message: 'You are already subscribed to Klyvanta tax & legal updates.' }, 200, cors);
      }
      await env.DB.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').bind(email).run();
      return jsonResponse(
        { message: 'Subscribed! You will receive key tax & legal compliance updates.' },
        201,
        cors
      );
    }

    // Admin Login
    if (method === 'POST' && pathname === '/api/admin/login') {
      const body = await readJsonBody(request);
      const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body?.password === 'string' ? body.password : '';
      if (!EMAIL_RE.test(email) || !password) {
        return jsonResponse({ error: 'Please enter email and password.' }, 400, cors);
      }

      const envEmail = (env.ADMIN_EMAIL || '').trim().toLowerCase();
      const envPassword = env.ADMIN_PASSWORD || '';
      const jwtSecret = env.JWT_SECRET || '';

      if (!envEmail || !envPassword || !jwtSecret) {
        return jsonResponse({ error: 'Authentication service is not configured.' }, 500, cors);
      }

      const [emailHashA, emailHashB, passHashA, passHashB] = await Promise.all([
        sha256Bytes(email),
        sha256Bytes(envEmail),
        sha256Bytes(password),
        sha256Bytes(envPassword),
      ]);

      const validEmail = timingSafeEqualBytes(emailHashA, emailHashB);
      const validPass = timingSafeEqualBytes(passHashA, passHashB);
      if (!validEmail || !validPass) {
        return jsonResponse({ error: 'Invalid credentials.' }, 401, cors);
      }

      const user = { id: 1, email: envEmail, name: 'Klyvanta Admin', role: 'admin' };
      const token = await createToken(jwtSecret, user);
      return jsonResponse({ token, user }, 200, cors);
    }

    // Protected Admin Routes
    if (pathname.startsWith('/api/admin/')) {
      const admin = await requireAdmin(request, env);
      if (!admin) {
        return jsonResponse({ error: 'Authentication required' }, 401, cors);
      }

      if (method === 'GET' && pathname === '/api/admin/me') {
        return jsonResponse({ user: admin }, 200, cors);
      }

      if (method === 'GET' && pathname === '/api/admin/stats') {
        const [totalRow, newRow, contactedRow, scheduledRow, closedRow, subsRow] = await Promise.all([
          env.DB.prepare('SELECT COUNT(*) AS cnt FROM consultations').first(),
          env.DB.prepare("SELECT COUNT(*) AS cnt FROM consultations WHERE status = 'new'").first(),
          env.DB.prepare("SELECT COUNT(*) AS cnt FROM consultations WHERE status = 'contacted'").first(),
          env.DB.prepare("SELECT COUNT(*) AS cnt FROM consultations WHERE status = 'scheduled'").first(),
          env.DB.prepare("SELECT COUNT(*) AS cnt FROM consultations WHERE status = 'closed'").first(),
          env.DB.prepare('SELECT COUNT(*) AS cnt FROM newsletter_subscribers').first(),
        ]);
        return jsonResponse(
          {
            stats: {
              total: Number(totalRow?.cnt ?? 0),
              new: Number(newRow?.cnt ?? 0),
              contacted: Number(contactedRow?.cnt ?? 0),
              scheduled: Number(scheduledRow?.cnt ?? 0),
              closed: Number(closedRow?.cnt ?? 0),
              subscribers: Number(subsRow?.cnt ?? 0),
            },
          },
          200,
          cors
        );
      }

      if (method === 'GET' && pathname === '/api/admin/consultations') {
        const status = url.searchParams.get('status') || '';
        const stmt =
          status && ALLOWED_STATUSES.has(status)
            ? env.DB.prepare('SELECT * FROM consultations WHERE status = ? ORDER BY created_at DESC, id DESC').bind(status)
            : env.DB.prepare('SELECT * FROM consultations ORDER BY created_at DESC, id DESC');
        const { results } = await stmt.all();
        const consultations = (results || []).map((r) => ({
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
        }));
        return jsonResponse({ consultations }, 200, cors);
      }

      if (pathname.startsWith('/api/admin/consultations/')) {
        const idStr = pathname.slice('/api/admin/consultations/'.length);
        const id = Number(idStr);
        if (!Number.isInteger(id) || id <= 0) {
          return jsonResponse({ error: 'Invalid consultation ID.' }, 400, cors);
        }

        if (method === 'PATCH') {
          const body = await readJsonBody(request);
          const existing = await env.DB.prepare('SELECT id, status, admin_notes FROM consultations WHERE id = ?')
            .bind(id)
            .first();
          if (!existing) {
            return jsonResponse({ error: 'Consultation not found.' }, 404, cors);
          }
          const nextStatus =
            typeof body?.status === 'string' && ALLOWED_STATUSES.has(body.status)
              ? body.status
              : existing.status;
          const nextNotes =
            typeof body?.adminNotes === 'string'
              ? body.adminNotes.trim().slice(0, 2000)
              : existing.admin_notes;

          await env.DB.prepare(
            "UPDATE consultations SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?"
          )
            .bind(nextStatus, nextNotes, id)
            .run();

          return jsonResponse({ success: true, id, status: nextStatus, adminNotes: nextNotes }, 200, cors);
        }

        if (method === 'DELETE') {
          await env.DB.prepare('DELETE FROM consultations WHERE id = ?').bind(id).run();
          return jsonResponse({ success: true }, 200, cors);
        }
      }

      if (method === 'GET' && pathname === '/api/admin/newsletter') {
        const { results } = await env.DB.prepare(
          'SELECT id, email, created_at FROM newsletter_subscribers ORDER BY created_at DESC, id DESC'
        ).all();
        const subscribers = (results || []).map((r) => ({
          id: r.id,
          email: r.email,
          createdAt: r.created_at,
        }));
        return jsonResponse({ subscribers }, 200, cors);
      }
    }

    return jsonResponse({ error: 'API route not found' }, 404, cors);
  } catch (err) {
    console.error(
      JSON.stringify({
        event: 'api_error',
        path: pathname,
        method,
        message: err instanceof Error ? err.message : String(err),
      })
    );
    return jsonResponse({ error: 'Internal server error' }, 500, cors);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env, url);
    }
    return env.ASSETS.fetch(request);
  },
};
