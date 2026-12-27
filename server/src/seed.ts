import 'dotenv/config';
import { getDb, queryOne, runSql, persistDb } from './db.js';
import { hashPassword } from './auth.js';

interface SeedService {
  slug: string;
  category: 'taxation' | 'accounting' | 'legal';
  title: string;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  documents: string[];
  turnaround: string;
  featured: boolean;
  sortOrder: number;
}

const SERVICES: SeedService[] = [
  // TAXATION & COMPLIANCE (7)
  {
    slug: 'gst-registration',
    category: 'taxation',
    title: 'GST Registration',
    shortDescription: 'End-to-end GSTIN registration for proprietorships, firms, LLPs, companies, and e-commerce sellers.',
    fullDescription:
      'We handle complete Goods & Services Tax registration including HSN/SAC code mapping, jurisdiction selection, ARN tracking, clarification replies to GST officers, and post-registration compliance onboarding.',
    deliverables: [
      'Eligibility & threshold assessment',
      'Application filing (Form GST REG-01)',
      'Query/notice clarification replies if raised',
      'GSTIN certificate delivery & onboarding checklist',
    ],
    documents: ['PAN & Aadhaar of applicant/directors', 'Business address proof & NOC / Rent Agreement', 'Bank account statement or cancelled cheque', 'Incorporation / Partnership deed (if applicable)'],
    turnaround: '3–7 Working Days',
    featured: true,
    sortOrder: 1,
  },
  {
    slug: 'gst-return-filing',
    category: 'taxation',
    title: 'GST Return Filing (GSTR-1, 3B, etc.)',
    shortDescription: 'Accurate monthly, quarterly, and annual GST return filings with zero late-fee surprises.',
    fullDescription:
      'Systematic preparation and filing of GSTR-1, GSTR-3B, CMP-08, GSTR-4, and annual GSTR-9/9C returns, backed by invoice-level review and timely filing reminders.',
    deliverables: [
      'Monthly / quarterly GSTR-1 & GSTR-3B filing',
      'Invoice register validation & HSN summary',
      'Tax liability optimization before offset',
      'Filed acknowledgments & compliance calendar',
    ],
    documents: ['Sales & purchase registers (Excel / Tally)', 'Credit & debit notes register', 'E-way bill / export summary (if applicable)', 'Previous period return copies'],
    turnaround: 'Before Statutory Due Dates',
    featured: true,
    sortOrder: 2,
  },
  {
    slug: 'gst-amendments-compliance',
    category: 'taxation',
    title: 'GST Amendments & Compliance',
    shortDescription: 'Core & non-core amendments, cancellation/revocation, LUT filing, and notice responses.',
    fullDescription:
      'Keep your GST registration accurate and compliant through changes in business address, authorized signatories, additional places of business, bank details, LUT renewals, and departmental compliance queries.',
    deliverables: [
      'Core & non-core field amendment filings',
      'Letter of Undertaking (LUT) for exporters',
      'GST cancellation or revocation applications',
      'Drafting replies to show-cause & scrutiny notices',
    ],
    documents: ['Active GST login credentials / authorization', 'Supporting proof for changed particulars', 'Copy of departmental notice (if any)', 'Authorized signatory ID proof'],
    turnaround: '2–5 Working Days',
    featured: false,
    sortOrder: 3,
  },
  {
    slug: 'itc-support',
    category: 'taxation',
    title: 'Input Tax Credit (ITC) Support',
    shortDescription: 'GSTR-2B matching, blocked credit reviews, vendor follow-up sheets, and reversal compliance.',
    fullDescription:
      'Protect working capital by claiming every eligible rupee of Input Tax Credit accurately. We reconcile purchase registers against GSTR-2B, flag mismatches, and ensure Rule 36/42/43 compliance.',
    deliverables: [
      'Line-by-line GSTR-2B vs. Books reconciliation',
      'Vendor-wise mismatch & non-filer tracker',
      'Eligible vs. ineligible / blocked credit review',
      'ITC reclaim & reversal advisory',
    ],
    documents: ['Purchase register with GSTIN & invoice numbers', 'GSTR-2B download / portal access', 'Journal vouchers for reversals', 'Credit notes received during the period'],
    turnaround: '2–4 Working Days',
    featured: false,
    sortOrder: 4,
  },
  {
    slug: 'itr-filing',
    category: 'taxation',
    title: 'Income Tax Return (ITR) Filing',
    shortDescription: 'ITR-1 to ITR-7 filings for salaried individuals, professionals, firms, LLPs, companies, and trusts.',
    fullDescription:
      'Comprehensive direct tax preparation covering salary, house property, capital gains, business/profession income, foreign assets, and deductions optimization under both old and new tax regimes.',
    deliverables: [
      'Old vs. New regime tax comparison',
      'AIS / TIS / Form 26AS reconciliation',
      'Accurate ITR preparation & e-verification support',
      'Capital gains & business computation statement',
    ],
    documents: ['PAN, Aadhaar & bank details', 'Form 16 / 16A & salary slips', 'AIS, TIS & Form 26AS statements', 'Investment proofs & capital gain statements'],
    turnaround: '1–3 Working Days',
    featured: true,
    sortOrder: 5,
  },
  {
    slug: 'tds-registration-returns',
    category: 'taxation',
    title: 'TDS Registration & Return Filing',
    shortDescription: 'TAN application, quarterly TDS/TCS returns (24Q, 26Q, 27Q), and Form 16/16A issuance.',
    fullDescription:
      'Ensure accurate tax deduction at source across salaries, contractor payments, rent, and professional fees, eliminating interest penalties and TRACES defaults.',
    deliverables: [
      'TAN registration & TRACES portal setup',
      'Monthly TDS deduction working & challan prep',
      'Quarterly 24Q / 26Q / 27Q return filing',
      'Form 16 / 16A download & correction statements',
    ],
    documents: ['Deductor PAN & TAN details', 'Party-wise payment ledger & PAN list', 'TDS challan receipts (CIN)', 'Previous quarter CSI & FVU files (if revising)'],
    turnaround: '2–4 Working Days',
    featured: false,
    sortOrder: 6,
  },
  {
    slug: 'tax-planning-advisory',
    category: 'taxation',
    title: 'Tax Planning & Advisory',
    shortDescription: 'Year-round direct & indirect tax structuring to lawfully optimize liabilities and reduce risk.',
    fullDescription:
      'Forward-looking advisory tailored to business owners, high-income professionals, and growing enterprises — aligning entity structure, remuneration, deductions, and advance tax scheduling.',
    deliverables: [
      'Annual tax efficiency diagnostic report',
      'Advance tax estimation & installment schedule',
      'Entity structure & salary/dividend planning',
      'Written advisory note for key transactions',
    ],
    documents: ['Last 2–3 years ITR & financial statements', 'Current-year projected revenue & expenses', 'Existing loan & investment summary', 'Entity charter / partnership agreement'],
    turnaround: '3–5 Working Days',
    featured: false,
    sortOrder: 7,
  },

  // ACCOUNTING & BUSINESS SUPPORT (7)
  {
    slug: 'accounting-bookkeeping',
    category: 'accounting',
    title: 'Accounting & Bookkeeping',
    shortDescription: 'Clean day-to-day recording of sales, purchases, expenses, and journals in Tally / Zoho / Excel.',
    fullDescription:
      'Reliable outsourced bookkeeping ensuring every voucher, invoice, receipt, and statutory entry is accurately classified and audit-ready throughout the financial year.',
    deliverables: [
      'Voucher entry (sales, purchase, bank, journal)',
      'Expense & cost-centre categorization',
      'Receivables & payables aging tracking',
      'Monthly books closing checklist',
    ],
    documents: ['Bank statements (PDF / Excel)', 'Sales & purchase invoice folders', 'Cash expense vouchers & petty cash logs', 'Payroll & loan EMI schedules'],
    turnaround: 'Ongoing Monthly / Weekly',
    featured: true,
    sortOrder: 8,
  },
  {
    slug: 'financial-statements',
    category: 'accounting',
    title: 'Ledger, Trial Balance & Financial Statements',
    shortDescription: 'Structured ledgers, trial balances, Profit & Loss statements, and Balance Sheets for stakeholders.',
    fullDescription:
      'Preparation of clear, compliant financial statements ready for bank loans, investor reviews, statutory audits, and annual tax filings.',
    deliverables: [
      'Scrutinized general ledger & schedules',
      'Trial balance with adjustment entries',
      'Profit & Loss Account & Balance Sheet',
      'Cash flow summary & depreciation schedule',
    ],
    documents: ['Accounting software backup / books', 'Closing stock valuation', 'Fixed asset invoices & loan statements', 'Prior-year signed financials'],
    turnaround: '3–7 Working Days',
    featured: true,
    sortOrder: 9,
  },
  {
    slug: 'bank-reconciliation',
    category: 'accounting',
    title: 'Bank Reconciliation',
    shortDescription: 'Accurate matching of bank feeds, payment gateways, and UPI settlements with books of accounts.',
    fullDescription:
      'Eliminate unrecorded charges, duplicate entries, and stale cheques by reconciling all operating bank accounts, credit cards, and gateway payouts every month.',
    deliverables: [
      'Account-wise Bank Reconciliation Statement (BRS)',
      'Suspense / unidentified entry resolution list',
      'Gateway fee & chargeback adjustment entries',
      'Clean reconciled closing balance confirmation',
    ],
    documents: ['Complete bank statements for the period', 'Payment gateway settlement reports', 'Accounting bank ledger extract', 'Cheque register (if issued)'],
    turnaround: '1–3 Working Days',
    featured: false,
    sortOrder: 10,
  },
  {
    slug: 'gst-itc-reconciliation',
    category: 'accounting',
    title: 'GST & ITC Reconciliation',
    shortDescription: 'Tri-party reconciliation across books of accounts, GSTR-1, GSTR-3B, and GSTR-2B.',
    fullDescription:
      'Prevent annual audit discrepancies and notices with comprehensive period-wise reconciliation of outward supplies, tax liabilities, electronic credit/cash ledgers, and input tax credit.',
    deliverables: [
      'Books vs. GSTR-1 vs. GSTR-3B summary matrix',
      'Electronic cash & credit ledger matching',
      'Actionable discrepancy resolution notes',
      'Annual GSTR-9 readiness pack',
    ],
    documents: ['Tally / accounting software GST reports', 'Portal downloads (GSTR-1, 2B, 3B)', 'Electronic ledger extracts', 'Credit/debit note log'],
    turnaround: '2–5 Working Days',
    featured: false,
    sortOrder: 11,
  },
  {
    slug: 'mis-monthly-reports',
    category: 'accounting',
    title: 'MIS & Monthly Reports',
    shortDescription: 'Decision-ready dashboards covering margins, cash runway, receivables, and budget variance.',
    fullDescription:
      'Turn raw accounting data into crisp executive monthly packs that help founders and directors track profitability, working capital, and growth KPIs clearly.',
    deliverables: [
      'Executive P&L and margin trend sheet',
      'Receivable/payable aging & collection alerts',
      'Budget vs. actual expense variance analysis',
      'Key ratio summary & leadership briefing note',
    ],
    documents: ['Updated monthly trial balance & books', 'Department/project revenue splits', 'Annual budget or target sheet (optional)', 'Prior month MIS pack (if any)'],
    turnaround: 'By 10th of Every Month',
    featured: false,
    sortOrder: 12,
  },
  {
    slug: 'business-accounts-management',
    category: 'accounting',
    title: 'Business Accounts Management',
    shortDescription: 'Complete outsourced finance desk covering invoicing controls, vendor bills, and compliance tracking.',
    fullDescription:
      'An integrated accounts team for SMEs that want clean books, timely vendor reconciliations, statutory calendar discipline, and reliable audit coordination without full-time overhead.',
    deliverables: [
      'Dedicated monthly accounts maintenance',
      'Vendor reconciliation & payment schedule prep',
      'GST / TDS / PF / PT calendar coordination',
      'Year-end auditor liaison & query closure',
    ],
    documents: ['Existing accounting software access', 'Vendor & customer master sheets', 'Active statutory registration details', 'Bank view-only access / monthly PDFs'],
    turnaround: 'Ongoing Retainer',
    featured: false,
    sortOrder: 13,
  },
  {
    slug: 'virtual-cfo-support',
    category: 'accounting',
    title: 'Virtual CFO Support (On Demand)',
    shortDescription: 'Strategic financial oversight, cash flow planning, unit economics, and investor-ready reporting.',
    fullDescription:
      'Access senior finance and compliance leadership flexibly as your company scales — from pricing and margin diagnostics to debt/equity data rooms and board-level reviews.',
    deliverables: [
      'Rolling 12-month cash flow & scenario forecast',
      'Working capital & profitability strategy review',
      'Financial projections & bank/investor deck review',
      'Monthly leadership strategy consultation call',
    ],
    documents: ['Historical 24-month financials & MIS', 'Sales pipeline & unit cost sheet', 'Debt schedule & cap table (if applicable)', 'Key business goals for the next 12 months'],
    turnaround: 'Flexible Monthly / On-Demand',
    featured: true,
    sortOrder: 14,
  },

  // LEGAL SERVICES (7)
  {
    slug: 'legal-advisory-consultation',
    category: 'legal',
    title: 'Legal Advisory & Consultation',
    shortDescription: 'Clear, practical legal opinions and risk assessment for individuals, founders, and corporates.',
    fullDescription:
      'Structured consultation led by AIBE Enrolled Advocate Shivani Singh and our legal team — evaluating rights, obligations, remedies, and litigation/settlement strategy before you act.',
    deliverables: [
      'Focused fact & document review session',
      'Risk matrix & statutory position summary',
      'Recommended action roadmap (notice/settlement/suit)',
      'Optional written legal opinion note',
    ],
    documents: ['Brief written chronology of facts', 'Copies of agreements / notices / emails', 'Prior correspondence or court orders (if any)', 'Identity proof of client / authorized representative'],
    turnaround: 'Same / Next Business Day Slot',
    featured: true,
    sortOrder: 15,
  },
  {
    slug: 'civil-criminal-family-matters',
    category: 'legal',
    title: 'Civil, Criminal & Family Matters',
    shortDescription: 'Representation and drafting for recovery suits, property disputes, bail, matrimonial & family cases.',
    fullDescription:
      'Compassionate yet resolute advocacy across civil recovery and injunction suits, property/title matters, criminal defense & bail applications, and family/matrimonial settlements.',
    deliverables: [
      'Pleadings, plaints, written statements & replies',
      'Bail, anticipatory bail & quashing petitions',
      'Mutual & contested family / maintenance proceedings',
      'Consistent case tracking & client hearing updates',
    ],
    documents: ['Relevant property / financial / FIR records', 'Legal notices received or sent earlier', 'Certified copies of prior orders (if pending)', 'Identity & residence verification'],
    turnaround: 'Urgent Priority Available',
    featured: true,
    sortOrder: 16,
  },
  {
    slug: 'cheque-bounce-sec-138',
    category: 'legal',
    title: 'Cheque Bounce (Section 138 NI Act)',
    shortDescription: 'Strict statutory notice drafting, criminal complaints, defense representation, and recovery settlements.',
    fullDescription:
      'Time-sensitive legal action under Section 138 of the Negotiable Instruments Act, 1881 — covering both complainants recovering dues and accused persons defending wrongful claims.',
    deliverables: [
      '15-day statutory demand notice drafting & dispatch',
      'Complaint drafting under Section 138 NI Act',
      'Evidence affidavit & trial representation',
      'Compounding / settlement deed execution',
    ],
    documents: ['Original dishonoured cheque (front & back)', 'Bank return memo with return reason & date', 'Underlying invoice, agreement or ledger', 'Tracking proof & notices previously issued'],
    turnaround: 'Urgent Statutory Timeline (24–48 hrs)',
    featured: true,
    sortOrder: 17,
  },
  {
    slug: 'contract-drafting-vetting',
    category: 'legal',
    title: 'Contract Drafting & Legal Research',
    shortDescription: 'Precision drafting and redlining of Agreements, MOUs, NDAs, Vendor Contracts, and Founder Deeds.',
    fullDescription:
      'Protect commercial interests with unambiguous, enforceable contracts drafted for Indian law — covering payment safeguards, IP ownership, indemnities, confidentiality, and dispute clauses.',
    deliverables: [
      'Custom drafting or tracked-changes redline review',
      'Risk highlights & negotiation talking points',
      'Dispute resolution & termination safeguard clauses',
      'Clean execution-ready final document',
    ],
    documents: ['Draft contract / term sheet (for vetting)', 'Commercial terms: pricing, scope & timelines', 'Entity details of signing parties', 'Specific concerns or negotiation priorities'],
    turnaround: '2–4 Working Days',
    featured: false,
    sortOrder: 18,
  },
  {
    slug: 'corporate-commercial-legal',
    category: 'legal',
    title: 'Corporate & Commercial Legal Support',
    shortDescription: 'Governance advisory, shareholder agreements, commercial notices, recovery & dispute resolution.',
    fullDescription:
      'Dedicated legal backbone for Pvt. Ltd. companies, LLPs, startups, and MSMEs — managing corporate governance, vendor disputes, statutory notices, and commercial negotiations.',
    deliverables: [
      'Board resolutions & corporate governance notes',
      'Legal demand notices & reply management',
      'Arbitration & mediation strategy support',
      'Ongoing corporate legal retainer options',
    ],
    documents: ['Certificate of Incorporation / MOA & AOA / LLP Deed', 'Commercial contracts & disputed invoices', 'Board/shareholder approval minutes (if any)', 'Prior notices or email threads'],
    turnaround: '2–5 Working Days',
    featured: false,
    sortOrder: 19,
  },
  {
    slug: 'labour-employment-law',
    category: 'legal',
    title: 'Labour & Employment Law Matters',
    shortDescription: 'Employment contracts, HR policies, POSH guidance, severance agreements, and labour dispute defense.',
    fullDescription:
      'Support businesses and professionals on fair, compliant workplace documentation, termination procedures, non-solicitation protections, and representation before labour authorities.',
    deliverables: [
      'Offer letters, employment & consultant contracts',
      'HR handbook, NDA & confidentiality policies',
      'Show-cause, disciplinary & severance documentation',
      'Representation in conciliation / labour forums',
    ],
    documents: ['Existing offer letter / employment policy', 'Employee correspondence & payroll ledger', 'Notices from labour department (if any)', 'Organization headcount & entity type'],
    turnaround: '3–5 Working Days',
    featured: false,
    sortOrder: 20,
  },
  {
    slug: 'court-representation',
    category: 'legal',
    title: 'District Court, High Court & Forum Representation',
    shortDescription: 'All-India enrolled advocacy across District Courts, High Courts, tribunals, and regulatory forums.',
    fullDescription:
      'Seasoned courtroom advocacy backed by meticulous brief preparation, legal research, and transparent client communication across District Courts, Delhi & other High Courts, NCLT, consumer commissions, and appellate forums.',
    deliverables: [
      'Case strategy, brief indexing & precedent research',
      'Filing, arguments & interim relief applications',
      'Appearance by AIBE-enrolled Advocate (All India)',
      'Post-hearing order summaries & next-date alerts',
    ],
    documents: ['Complete case file / lower court papers', 'Certified copies of orders / judgments', 'Signed Vakalatnama & authorization', 'Supporting affidavits & evidentiary annexures'],
    turnaround: 'Aligned With Cause List & Urgency',
    featured: true,
    sortOrder: 21,
  },
];

const ARTICLES = [
  {
    slug: 'gst-itc-reconciliation-guide',
    category: 'GST & Taxation',
    title: 'Why Monthly GSTR-2B Reconciliation Saves Businesses From Tax Notices',
    excerpt: 'Claiming Input Tax Credit strictly on invoice-level matching prevents interest penalties, vendor defaults, and year-end scrutiny under GST law.',
    content: `Input Tax Credit (ITC) directly protects your business cash flow, yet it remains the single most frequent trigger for GST scrutiny notices in India.\n\nUnder Rule 36(4) and Section 16(2)(aa) of the CGST Act, businesses can only claim ITC on invoices and debit notes actually furnished by suppliers in their GSTR-1 and reflected in the recipient's auto-drafted GSTR-2B statement.\n\nAt Klyvanta, our monthly reconciliation workflow follows three disciplined steps:\n\n1. **Line-by-Line Matching**: Every purchase invoice in your accounting books is matched by GSTIN, invoice number, date, taxable value, and tax split against GSTR-2B.\n2. **Vendor Risk Flagging**: Suppliers who have delayed filing or reported mismatched amounts are isolated into a vendor follow-up sheet so your team can hold payment until compliance is restored.\n3. **Blocked Credit & Reversal Audit**: Credits ineligible under Section 17(5) or subject to proportionate reversal under Rules 42/43 are segregated before filing GSTR-3B.\n\nBuilding this monthly habit transforms your annual GSTR-9 filing from a stressful reconciliation sprint into a smooth, audit-ready confirmation.`,
    author: 'Ashok Kumar, Founder & Director',
    readTime: '4 min read',
    publishedAt: '2026-12-10',
  },
  {
    slug: 'section-138-cheque-bounce-timeline',
    category: 'Legal Advisory',
    title: 'Cheque Bounce Under Section 138 NI Act: Critical Statutory Timelines',
    excerpt: 'Missing a single deadline under the Negotiable Instruments Act can weaken an otherwise strong recovery claim. Here is the exact legal checklist.',
    content: `A dishonoured cheque creates both a civil recovery right and a criminal remedy under Section 138 of the Negotiable Instruments Act, 1881 — provided every statutory deadline is respected.\n\n**Key Timelines You Must Track:**\n\n- **Presentation Window**: A cheque must be presented within 3 months from the date written on it (or within its stated validity period).\n- **Demand Notice (30 Days)**: Once the bank issues the Cheque Return Memo, a written legal demand notice must be sent to the drawer within **30 days**.\n- **Payment Window (15 Days)**: The drawer receives **15 clear days** from receipt of the notice to clear the cheque amount.\n- **Filing the Complaint (30 Days)**: If payment is still not made, the criminal complaint must be filed before the competent Magistrate within **30 days** from the expiry of that 15-day window.\n\nWhether you are pursuing rightful payment recovery or defending a disputed cheque notice, preserving original memos, postal receipts, and underlying invoices is decisive.`,
    author: 'Adv. Shivani Singh, Chief Legal Officer',
    readTime: '5 min read',
    publishedAt: '2026-11-28',
  },
  {
    slug: 'choosing-right-business-entity-india',
    category: 'Business Structuring',
    title: 'Proprietorship vs. LLP vs. Pvt. Ltd.: Choosing the Right Entity Structure',
    excerpt: 'Liability protection, tax rates, fundraising goals, and compliance cost differ sharply across Indian business structures. Compare before incorporating.',
    content: `Selecting the right legal structure early prevents costly migrations later as your revenue, headcount, or investor interest grows.\n\n- **Sole Proprietorship**: Simplest to launch with minimal compliance overhead, ideal for solo consultants and small traders. However, liability is unlimited and raising equity is impractical.\n- **Partnership Firm**: Flexible governance through a deed and easy banking setup, suitable for family or closely held businesses, though partners share liability.\n- **Limited Liability Partnership (LLP)**: Combines limited liability protection with lower annual compliance costs than a private limited company — well suited for professional practices and bootstrapped SMEs.\n- **Private Limited Company (Pvt. Ltd.)**: The gold standard for startups, venture funding, ESOPs, and corporate credibility, with separate legal identity and structured ROC/tax governance.\n- **NGO / Trust / Society**: Purpose-built for charitable, educational, or social impact missions seeking 12A/80G tax exemptions.\n\nOur combined taxation and legal team evaluates your projected turnover, risk exposure, and growth plans before recommending a structure.`,
    author: 'Klyvanta Advisory Desk',
    readTime: '4 min read',
    publishedAt: '2026-11-12',
  },
  {
    slug: 'virtual-cfo-benefits-growing-smes',
    category: 'Accounting & Finance',
    title: 'When Should a Growing MSME Bring On Virtual CFO Support?',
    excerpt: 'Clean bookkeeping tells you what happened last month. Strategic MIS and Virtual CFO support help you steer cash flow and margins for the next year.',
    content: `Many profitable Indian SMEs hit working-capital crunches simply because financial insight lags weeks behind real business operations.\n\nSigns your business is ready for on-demand Virtual CFO support:\n\n1. **Revenue Is Growing, Cash Feels Tight**: Receivables are stretching past 60–90 days while statutory and vendor dues arrive on fixed dates.\n2. **Unclear Unit Margins**: You know top-line sales, but not which product line, branch, or client segment generates true net profit.\n3. **Bank Credit or Investor Plans**: Lenders and investors expect clean MIS packs, reconciled books, DSCR summaries, and realistic 12-month projections.\n4. **Multiple Compliance Touchpoints**: Coordinating GST, TDS, ITR, labour laws, and commercial contracts under fragmented vendors creates blind spots.\n\nWith Klyvanta's under-one-roof model, Virtual CFO leadership integrates seamlessly with bookkeeping, taxation, and corporate legal governance.`,
    author: 'Ashok Kumar, Founder & Director',
    readTime: '3 min read',
    publishedAt: '2026-10-29',
  },
];

const FAQS = [
  {
    category: 'General',
    question: 'What makes Klyvanta different from hiring a separate CA, accountant, and advocate?',
    answer: 'Klyvanta brings Taxation & Compliance, Accounting & Business Support, and Legal Advisory & Court Representation together under one roof. That eliminates miscommunication between advisors — your contracts, GST filings, financial statements, and legal disputes stay aligned in one coordinated team.',
    sortOrder: 1,
  },
  {
    category: 'Taxation',
    question: 'Can you handle GST registration, monthly returns, and old pending notices together?',
    answer: 'Yes. We assist with new GST registrations, amendments, ongoing GSTR-1/3B filings, GSTR-2B ITC reconciliations, and drafting structured replies to scrutiny or show-cause notices.',
    sortOrder: 2,
  },
  {
    category: 'Taxation',
    question: 'Who do you file Income Tax Returns (ITR) for?',
    answer: 'We file ITRs for salaried individuals, freelancers and professionals, proprietorships, partnership firms, LLPs, Private Limited / Limited companies, and NGOs/Trusts — including capital gains calculations and AIS/TIS reconciliation.',
    sortOrder: 3,
  },
  {
    category: 'Legal',
    question: 'Do you represent clients outside Delhi as well?',
    answer: 'Yes. Adv. Shivani Singh is an AIBE Enrolled Advocate (All India), enabling legal advisory, drafting, and representation across District Courts, High Courts, tribunals, and regulatory forums.',
    sortOrder: 4,
  },
  {
    category: 'Legal',
    question: 'How urgently should I reach out for a cheque bounce (Section 138 NI Act) matter?',
    answer: 'Immediately after receiving the bank return memo. Under Section 138 NI Act, the statutory demand notice must be dispatched within 30 days of the return memo, so prompt review protects your legal remedies.',
    sortOrder: 5,
  },
  {
    category: 'Accounting',
    question: 'How does on-demand Virtual CFO support work?',
    answer: 'You can engage us on a flexible monthly retainer or for specific milestones — such as setting up MIS reporting, cleaning historical ledgers, preparing bank loan projections, or conducting quarterly profitability reviews — without hiring a full-time CFO.',
    sortOrder: 6,
  },
  {
    category: 'Confidentiality',
    question: 'How is my financial and legal data kept confidential?',
    answer: 'Every inquiry, accounting ledger, contract, and case file is handled strictly on a need-to-know basis by our authorized professionals, governed by professional privilege, confidentiality commitments, and secure access protocols.',
    sortOrder: 7,
  },
  {
    category: 'Consultation',
    question: 'How can I book a consultation and what modes are available?',
    answer: 'Use the Book Consultation form on this page, call 8882527986 / +91 6826184998, message us on WhatsApp at 9026589115, or email klyvantataxlegalconsultancy@gmail.com. We support Phone/WhatsApp calls, Video consultations, Email reviews, and In-person appointments.',
    sortOrder: 8,
  },
];

async function seed() {
  const db = await getDb();

  // Sync admin user with env credentials (replaces previous default admin if email changed)
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@klyvanta.local').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe@Klyvanta2026';
  const existingAdmin = queryOne(db, 'SELECT id FROM admin_users WHERE email = ?', [adminEmail]);
  if (!existingAdmin) {
    db.run('DELETE FROM admin_users WHERE email = ?', ['admin@klyvanta.local']);
    runSql(
      db,
      'INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, ?, ?, ?)',
      [adminEmail, 'Klyvanta Admin', hashPassword(adminPassword), 'admin']
    );
    console.log(`Seeded admin account: ${adminEmail}`);
  } else {
    runSql(
      db,
      'UPDATE admin_users SET password_hash = ? WHERE email = ?',
      [hashPassword(adminPassword), adminEmail]
    );
  }

  // Upsert services so local SQLite stays in sync with seed updates
  for (const s of SERVICES) {
    const exists = queryOne(db, 'SELECT id FROM services WHERE slug = ?', [s.slug]);
    if (!exists) {
      db.run(
        `INSERT INTO services
          (slug, category, title, short_description, full_description, deliverables_json, documents_json, turnaround, featured, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.slug,
          s.category,
          s.title,
          s.shortDescription,
          s.fullDescription,
          JSON.stringify(s.deliverables),
          JSON.stringify(s.documents),
          s.turnaround,
          s.featured ? 1 : 0,
          s.sortOrder,
        ]
      );
    } else {
      db.run(
        `UPDATE services
         SET category = ?, title = ?, short_description = ?, full_description = ?,
             deliverables_json = ?, documents_json = ?, turnaround = ?, featured = ?, sort_order = ?
         WHERE slug = ?`,
        [
          s.category,
          s.title,
          s.shortDescription,
          s.fullDescription,
          JSON.stringify(s.deliverables),
          JSON.stringify(s.documents),
          s.turnaround,
          s.featured ? 1 : 0,
          s.sortOrder,
          s.slug,
        ]
      );
    }
  }

  // Seed articles
  for (const a of ARTICLES) {
    const exists = queryOne(db, 'SELECT id FROM articles WHERE slug = ?', [a.slug]);
    if (!exists) {
      db.run(
        `INSERT INTO articles (slug, category, title, excerpt, content, author, read_time, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [a.slug, a.category, a.title, a.excerpt, a.content, a.author, a.readTime, a.publishedAt]
      );
    }
  }

  // Seed FAQs
  const existingFaqCount = queryOne<{ cnt: number }>(db, 'SELECT COUNT(*) as cnt FROM faqs');
  if (!existingFaqCount || existingFaqCount.cnt === 0) {
    for (const f of FAQS) {
      db.run(
        'INSERT INTO faqs (category, question, answer, sort_order) VALUES (?, ?, ?, ?)',
        [f.category, f.question, f.answer, f.sortOrder]
      );
    }
  }

  persistDb();
  console.log(`Seed complete: ${SERVICES.length} services, ${ARTICLES.length} articles, ${FAQS.length} FAQs ensured.`);
}

// Allow importing ensureSeeded from index.ts or executing standalone via tsx src/seed.ts
export async function ensureSeeded() {
  await seed();
}

const isMain = process.argv[1]?.includes('seed');
if (isMain) {
  seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
