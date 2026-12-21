export type LogoMode = 'invert' | 'pill' | 'raw';

export interface NavLink {
  id: string;
  label: string;
  href: string;
  hasDot?: boolean;
  isExternal?: boolean;
}

export interface ClientLogo {
  id: string;
  name: string;
  logoUrl?: string;
}

export interface MiniQuote {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  avatarUrl?: string;
}

export interface ValuePillar {
  id: string;
  title: string;
  description: string;
  badge: string;
  imageUrl?: string;
}

export interface Specialty {
  id: string;
  title: string;
  category: 'Marketing & Growth' | 'AI & Automation' | 'Development & CRO';
  description: string;
  deliverables: string[];
  iconName: string;
  imageUrl?: string;
  featured?: boolean;
}

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  category: string;
  metric: string;
  summary: string;
  imageUrl?: string;
  liveUrl?: string;
  tags: string[];
}

export interface ResultCard {
  id: string;
  brand: string;
  handle: string;
  metric: string;
  quote: string;
  platform: 'X' | 'LinkedIn' | 'Case Study';
  imageUrl?: string;
}

export interface FrameworkStep {
  id: string;
  number: string;
  title: string;
  description: string;
  highlights: string[];
}

export interface PricingTier {
  id: string;
  name: string;
  badge?: string;
  description: string;
  originalPrice?: string;
  price: string;
  priceNote: string;
  slotsText: string;
  ctaText: string;
  ctaHref: string;
  highlighted?: boolean;
  features: string[];
}

export interface ProcessStep {
  id: string;
  number: string;
  title: string;
  description: string;
  visualTag: string;
  imageUrl?: string;
}

export interface ReviewItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  linkUrl?: string;
  avatarUrl?: string;
}

export interface FaqItem {
  id: string;
  number: string;
  question: string;
  answer: string;
}

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  heroImage?: string;
  content: string;
  published: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  publishedAt: string;
  coverImage?: string;
  published: boolean;
}

export interface LeadInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  specialty?: string;
  budget?: string;
  message: string;
  createdAt: string;
  status: 'new' | 'contacted' | 'archived';
}

export type CurrencyCode = 'USD' | 'GBP' | 'EUR' | 'BDT';

export interface InvoiceItem {
  id: string;
  title: string;
  description?: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  code: string;
  invoiceNumber: string;
  clientId?: string;
  clientName: string;
  clientEmail: string;
  clientCompany?: string;
  clientAddress?: string;
  currency: CurrencyCode;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  discount: number;
  taxPercent: number;
  notes?: string;
  paymentTerms?: string;
  createdAt: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  country?: string;
  notes?: string;
  createdAt: string;
}

export type AdminTab =
  | 'dashboard'
  | 'invoices'
  | 'clients'
  | 'leads'
  | 'users'
  | 'brand'
  | 'navigation'
  | 'hero'
  | 'specialties'
  | 'portfolio'
  | 'pricing'
  | 'reviews'
  | 'pages'
  | 'blog'
  | 'visibility'
  | 'backup';

export interface AdminUser {
  email: string;
  role: 'owner' | 'admin';
  permissions?: AdminTab[];
  addedAt: string;
}

export interface SectionVisibility {
  proofBar: boolean;
  pillars: boolean;
  specialties: boolean;
  portfolio: boolean;
  resultsWall: boolean;
  framework: boolean;
  pricing: boolean;
  process: boolean;
  intakeForm: boolean;
  reviews: boolean;
  faq: boolean;
}

export interface SiteConfig {
  brand: {
    name: string;
    tagline: string;
    logoUrl: string;
    logoMode: LogoMode;
    accentColor: string;
    accentSecondary: string;
    email: string;
    phone: string;
    location: string;
  };
  seo: {
    title: string;
    description: string;
    ogImage: string;
  };
  header: {
    navLinks: NavLink[];
    ctaText: string;
    ctaHref: string;
  };
  hero: {
    badgeText: string;
    headline: string;
    subheadline: string;
    primaryCtaText: string;
    primaryCtaHref: string;
    secondaryCtaText: string;
    secondaryCtaHref: string;
    showreelTitle: string;
    showreelImage: string;
    showreelVideoUrl: string;
    showreelCaption: string;
    clientLogos: ClientLogo[];
  };
  proofBar: {
    rating: string;
    ratingLabel: string;
    miniQuotes: MiniQuote[];
  };
  pillars: {
    title: string;
    subtitle: string;
    items: ValuePillar[];
  };
  specialties: {
    title: string;
    subtitle: string;
    items: Specialty[];
  };
  portfolio: {
    title: string;
    subtitle: string;
    tabs: string[];
    items: PortfolioItem[];
  };
  resultsWall: {
    title: string;
    subtitle: string;
    ctaText: string;
    items: ResultCard[];
  };
  framework: {
    title: string;
    subtitle: string;
    steps: FrameworkStep[];
  };
  pricing: {
    title: string;
    subtitle: string;
    tiers: PricingTier[];
  };
  process: {
    title: string;
    subtitle: string;
    steps: ProcessStep[];
  };
  intakeForm: {
    title: string;
    subtitle: string;
    submitText: string;
    budgetOptions: string[];
  };
  reviews: {
    title: string;
    subtitle: string;
    items: ReviewItem[];
  };
  faq: {
    title: string;
    subtitle: string;
    ctaText: string;
    items: FaqItem[];
  };
  sectionVisibility: SectionVisibility;
  pages: {
    about: {
      title: string;
      subtitle: string;
      heroImage: string;
      storyTitle: string;
      storyBody: string;
      stats: { label: string; value: string }[];
      values: { title: string; description: string }[];
    };
    services: {
      title: string;
      subtitle: string;
      heroImage: string;
      bottomCtaTitle: string;
      bottomCtaText: string;
    };
    caseStudies: {
      title: string;
      subtitle: string;
      featuredTitle: string;
      featuredSummary: string;
      featuredMetric: string;
      featuredImage: string;
    };
    contact: {
      title: string;
      subtitle: string;
      officeHours: string;
      responseTime: string;
      calendlyUrl: string;
    };
    privacyPolicy: {
      effectiveDate: string;
      title: string;
      body: string;
    };
    personalBranding: {
      badge: string;
      title: string;
      subtitle: string;
      heroImage: string;
      stats: { label: string; value: string }[];
      deliverables: { title: string; description: string }[];
      processSteps: { number: string; title: string; description: string }[];
      packageTitle: string;
      packagePrice: string;
      packageFeatures: string[];
    };
  };
  customPages: CustomPage[];
  blogPosts: BlogPost[];
  footer: {
    bigHeadline: string;
    emailLabel: string;
    copyright: string;
    socials: { id: string; label: string; href: string }[];
  };
}
