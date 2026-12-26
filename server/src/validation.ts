import { z } from 'zod';

export const consultationSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z
    .string()
    .trim()
    .min(8, 'Please enter a valid phone / WhatsApp number')
    .max(20)
    .regex(/^[+0-9\s\-()]+$/, 'Phone number contains invalid characters'),
  entityType: z.enum([
    'Individual / Salaried',
    'Proprietorship',
    'Partnership Firm',
    'Company (Pvt. Ltd. / Ltd.)',
    'LLP',
    'NGO / Trust / Society',
    'Startup / MSME',
  ]),
  serviceCategory: z.enum([
    'Taxation & Compliance',
    'Accounting & Business Support',
    'Legal Services',
    'Multiple / Combined Advisory',
  ]),
  serviceName: z.string().trim().max(160).optional().default(''),
  preferredDate: z.string().trim().max(40).optional().default(''),
  preferredMode: z
    .enum(['Phone / WhatsApp', 'Video Call', 'In-Person Consultation', 'Email Review'])
    .optional()
    .default('Phone / WhatsApp'),
  message: z
    .string()
    .trim()
    .min(10, 'Please briefly describe your requirement (at least 10 characters)')
    .max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').max(160),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const updateConsultationSchema = z.object({
  status: z.enum(['new', 'contacted', 'scheduled', 'closed']).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
});
