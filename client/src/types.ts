export type ServiceCategory = 'taxation' | 'accounting' | 'legal';

export interface ServiceItem {
  id: number;
  slug: string;
  category: ServiceCategory;
  title: string;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  documents: string[];
  turnaround: string;
  featured: boolean;
}

export interface ArticleItem {
  id: number;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  readTime: string;
  publishedAt: string;
}

export interface FaqItem {
  id: number;
  category: string;
  question: string;
  answer: string;
}

export interface ConsultationRecord {
  id: number;
  referenceCode: string;
  fullName: string;
  email: string;
  phone: string;
  entityType: string;
  serviceCategory: string;
  serviceName: string;
  preferredDate: string;
  preferredMode: string;
  message: string;
  status: 'new' | 'contacted' | 'scheduled' | 'closed';
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  total: number;
  new: number;
  contacted: number;
  scheduled: number;
  closed: number;
  subscribers: number;
}
