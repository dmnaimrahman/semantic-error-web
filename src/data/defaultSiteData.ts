import { SiteConfig } from '@/types/site';

export const defaultSiteData: SiteConfig = {
  brand: {
    name: 'Semantic Error',
    tagline: 'Digital Marketing, AI Automation & Web Engineering for UK & US Businesses',
    logoUrl: '/images/logo.png',
    logoMode: 'raw',
    accentColor: '#4F46E5',
    accentSecondary: '#3B82F6',
    email: 'hello@semanticerror.digital',
    phone: '+44 20 7946 0192 · +1 (415) 890-4321',
    location: 'London, UK · New York, USA (Remote-First)',
  },
  seo: {
    title: 'Semantic Error | Digital Marketing, AI Automation & Web Engineering Agency',
    description:
      'Semantic Error helps ambitious UK and US businesses scale with data-driven digital marketing, CRO, SEO, custom software, web development, and AI workflow automation.',
    ogImage: '/images/logo.png',
  },
  header: {
    navLinks: [
      { id: 'nav-1', label: 'Specialties', href: '/services' },
      { id: 'nav-2', label: 'Work', href: '/#Work' },
      { id: 'nav-3', label: 'Case Studies', href: '/case-studies' },
      { id: 'nav-4', label: 'Pricing', href: '/#Pricing', hasDot: true },
      { id: 'nav-5', label: 'Personal Branding', href: '/personal-branding' },
      { id: 'nav-6', label: 'Blog', href: '/blog' },
      { id: 'nav-7', label: 'About', href: '/about' },
    ],
    ctaText: "LET'S TALK!",
    ctaHref: '/contact',
  },
  hero: {
    badgeText: 'Trusted by 50+ UK & US Growth Teams',
    headline: 'Digital systems & growth that just work',
    subheadline:
      'We partner with ambitious UK and US businesses to engineer high-converting websites, SEO & lead-gen engines, custom software, and AI workflow automations that drive measurable revenue.',
    primaryCtaText: 'START YOUR PROJECT',
    primaryCtaHref: '#talk-to-us',
    secondaryCtaText: 'EXPLORE SPECIALTIES',
    secondaryCtaHref: '/services',
    showreelTitle: 'Semantic Error — UK & US Growth, Web & AI Automation',
    showreelImage: '',
    showreelVideoUrl: '',
    showreelCaption: 'Get Yours Next ↗',
    clientLogos: [
      { id: 'cl-0', name: 'Hobnob BD', logoUrl: '/images/logos/hobnob.svg' },
      { id: 'cl-0b', name: 'Career Research Centre', logoUrl: '/images/logos/crc.svg' },
      { id: 'cl-1', name: 'Meridian FinTech (UK)', logoUrl: '/images/logos/meridian.svg' },
      { id: 'cl-2', name: 'Veloce Cloud (US)', logoUrl: '/images/logos/veloce.svg' },
      { id: 'cl-3', name: 'Northbridge Legal', logoUrl: '/images/logos/northbridge.svg' },
      { id: 'cl-4', name: 'PulseOps SaaS', logoUrl: '/images/logos/pulseops.svg' },
      { id: 'cl-5', name: 'Kinetix Commerce', logoUrl: '/images/logos/kinetix.svg' },
      { id: 'cl-6', name: 'HarbourHealth AI', logoUrl: '/images/logos/harbourhealth.svg' },
    ],
  },
  proofBar: {
    rating: '4.9',
    ratingLabel: '50+ CLIENT REVIEWS',
    miniQuotes: [
      {
        id: 'mq-1',
        quote: 'Our landing page conversion rate jumped from 1.8% to 5.4% in 3 weeks.',
        author: 'Marcus Chen',
        role: 'Founder',
        company: 'Veloce AI',
      },
      {
        id: 'mq-2',
        quote: 'Their AI workflow automation saved our ops team 45+ hours every single week.',
        author: 'Sarah Jenkins',
        role: 'COO',
        company: 'FinStack',
      },
      {
        id: 'mq-3',
        quote: 'Semantic Error rebuilt our web platform and tripled qualified inbound leads.',
        author: 'David Alverez',
        role: 'VP Growth',
        company: 'NexaCloud',
      },
      {
        id: 'mq-4',
        quote: 'Best SEO & lead-gen execution we have ever partnered with.',
        author: 'Elena Rostova',
        role: 'CEO',
        company: 'PulseOps',
      },
    ],
  },
  pillars: {
    title: 'What Goes Into Every Engagement',
    subtitle: 'Strategy, engineering, and conversion science working in lockstep.',
    items: [
      {
        id: 'pil-1',
        title: 'Strategy & Positioning',
        description:
          'We audit your funnel, market positioning, and acquisition channels to build a data-backed growth blueprint before writing a single line of code.',
        badge: '01 / STRATEGY',
      },
      {
        id: 'pil-2',
        title: 'Engineering & AI',
        description:
          'From custom Next.js web platforms to autonomous AI agents and CRM workflow automations, we ship resilient systems built to scale.',
        badge: '02 / SYSTEMS',
      },
      {
        id: 'pil-3',
        title: 'Conversion & Scale',
        description:
          'Every pixel, headline, ad creative, and SEO cluster is relentlessly tested to turn raw traffic into qualified pipeline and revenue.',
        badge: '03 / REVENUE',
      },
    ],
  },
  specialties: {
    title: 'Our Core Specialties',
    subtitle:
      'Everything you need to attract, convert, and automate — engineered under one roof.',
    items: [
      {
        id: 'sp-1',
        title: 'Digital Marketing',
        category: 'Marketing & Growth',
        description:
          'Create data-driven marketing strategies that increase brand awareness, attract customers, and drive growth.',
        deliverables: ['Omnichannel Campaign Strategy', 'Paid Acquisition & Funnel Architecture', 'Attribution & ROI Analytics'],
        iconName: 'Megaphone',
        featured: true,
      },
      {
        id: 'sp-2',
        title: 'Conversion Rate Optimization',
        category: 'Development & CRO',
        description:
          'Optimize websites and landing pages to turn more visitors into qualified leads and customers.',
        deliverables: ['Heatmap & Funnel Drop-off Audits', 'A/B & Multivariate Testing', 'High-Converting Landing Pages'],
        iconName: 'TrendingUp',
        featured: true,
      },
      {
        id: 'sp-3',
        title: 'Custom Software Development',
        category: 'Development & CRO',
        description:
          'Develop tailored digital solutions that solve business challenges and improve operational efficiency.',
        deliverables: ['Full-Stack Web Applications', 'Internal Portals & Dashboards', 'API & Third-Party Integrations'],
        iconName: 'Code2',
        featured: true,
      },
      {
        id: 'sp-4',
        title: 'Business Growth Strategy',
        category: 'Marketing & Growth',
        description:
          'Combine technology, marketing, and automation to build scalable systems for sustainable business growth.',
        deliverables: ['Go-To-Market Roadmaps', 'RevOps & Pipeline Architecture', 'Unit Economics & Retention Loops'],
        iconName: 'Compass',
      },
      {
        id: 'sp-5',
        title: 'Lead Generation',
        category: 'Marketing & Growth',
        description:
          'Build targeted lead generation systems that help businesses attract and convert potential customers.',
        deliverables: ['Outbound & Inbound Funnels', 'Lead Magnets & Capture Systems', 'Automated Qualification & Routing'],
        iconName: 'Target',
      },
      {
        id: 'sp-6',
        title: 'Search Engine Optimization (SEO)',
        category: 'Marketing & Growth',
        description:
          'Improve search rankings, grow organic traffic, and generate qualified leads through strategic SEO.',
        deliverables: ['Technical SEO & Core Web Vitals', 'Programmatic & Content Clusters', 'Authority Link Building'],
        iconName: 'Search',
      },
      {
        id: 'sp-7',
        title: 'Social Media Marketing',
        category: 'Marketing & Growth',
        description:
          'Grow your online presence through strategic content, audience engagement, and social media campaigns.',
        deliverables: ['Founder & Brand Content Engines', 'Short-Form Video & Distribution', 'Community & Paid Social'],
        iconName: 'Share2',
      },
      {
        id: 'sp-8',
        title: 'AI Automation',
        category: 'AI & Automation',
        description:
          'Automate repetitive tasks and build smart workflows that save time and improve business efficiency.',
        deliverables: ['Custom AI Agents & Copilots', 'Automated Support & Lead Triage', 'LLM Knowledge-Base Pipelines'],
        iconName: 'Bot',
        featured: true,
      },
      {
        id: 'sp-9',
        title: 'Workflow Automation',
        category: 'AI & Automation',
        description:
          'Connect business tools and automate processes to reduce manual work and streamline operations.',
        deliverables: ['CRM, Slack & ERP Syncing', 'Make / n8n / Custom Webhooks', 'Zero-Touch Onboarding Flows'],
        iconName: 'Workflow',
      },
      {
        id: 'sp-10',
        title: 'Web Development',
        category: 'Development & CRO',
        description:
          'Build modern, responsive, and high-performing websites tailored to your business goals.',
        deliverables: ['Next.js & React Architectures', 'CMS & Admin Dashboards', 'Sub-Second Edge Performance'],
        iconName: 'Globe',
      },
      {
        id: 'sp-11',
        title: 'Video Editing',
        category: 'Marketing & Growth',
        description:
          'High-retention long-form YouTube edits, short-form Reels/TikToks, and SaaS product demos engineered to hook and convert.',
        deliverables: ['Short-Form Reels, Shorts & TikToks', 'YouTube Long-Form & Motion Graphics', 'SaaS Product & Ad Creatives'],
        iconName: 'Film',
        featured: true,
      },
      {
        id: 'sp-12',
        title: 'PPC Advertising',
        category: 'Marketing & Growth',
        description:
          'Precision-targeted Google Ads, Meta, and LinkedIn paid campaigns built to lower CAC and drive qualified UK & US pipeline.',
        deliverables: ['Google Search & Performance Max', 'LinkedIn & Meta Paid Acquisition', 'ROAS Tracking & Creative Testing'],
        iconName: 'MousePointerClick',
        featured: true,
      },
      {
        id: 'sp-13',
        title: 'Personal Branding',
        category: 'Marketing & Growth',
        description:
          'Turn founders and executives into category authorities through strategic LinkedIn, X, and video-first personal branding.',
        deliverables: ['Founder Content & Ghostwriting', 'Executive Video Positioning', 'Inbound Authority & Deal Flow'],
        iconName: 'UserCheck',
      },
    ],
  },
  portfolio: {
    title: 'The work we ship.',
    subtitle: 'Real brands, custom software, and growth engines built from concept to scale.',
    tabs: ['All Work', 'Web & Software', 'AI & Automation', 'Growth & SEO'],
    items: [
      {
        id: 'pf-1',
        title: 'Hobnob BD — Brand, Web Platform & Internal CRM',
        client: 'Hobnob BD',
        category: 'Web & Software',
        metric: 'Zero-to-Launch Stack',
        summary: 'Designed the brand identity, engineered the full-stack web platform, and built a custom internal CRM to manage leads and operations.',
        imageUrl: '/images/portfolio/hobnob-platform.svg',
        liveUrl: 'https://dmnaimrahman.vercel.app/',
        tags: ['Brand + Web', 'Custom Software', 'CRM'],
      },
      {
        id: 'pf-2',
        title: 'Career Research Centre — 250K+ Organic Growth Engine',
        client: 'Career Research Centre',
        category: 'Growth & SEO',
        metric: '250K+ Followers Grown',
        summary: 'Led full-funnel social media marketing, content strategy, and audience acquisition, scaling organic reach past 250,000+ followers.',
        imageUrl: '/images/portfolio/crc-growth.svg',
        liveUrl: 'https://dmnaimrahman.vercel.app/',
        tags: ['Social Media', 'Digital Marketing', 'Lead Gen'],
      },
      {
        id: 'pf-3',
        title: 'Custom CRM & Pipeline Automation Suite',
        client: 'Enterprise SMBs',
        category: 'AI & Automation',
        metric: '3.2x Faster Ops',
        summary: 'Built bespoke CRM dashboards with automated lead qualification, status workflows, and real-time reporting for high-velocity sales teams.',
        imageUrl: '/images/portfolio/custom-crm.svg',
        liveUrl: 'https://dmnaimrahman.vercel.app/',
        tags: ['Custom Software', 'Workflow Automation'],
      },
      {
        id: 'pf-4',
        title: 'POS & Inventory Management Software',
        client: 'Retail & Commerce',
        category: 'Web & Software',
        metric: 'Real-Time Sync',
        summary: 'Engineered a tailored Point-of-Sale and stock control web application with automated invoicing, analytics, and multi-branch tracking.',
        imageUrl: '/images/portfolio/pos-inventory.svg',
        liveUrl: 'https://dmnaimrahman.vercel.app/',
        tags: ['POS Software', 'Web Development'],
      },
      {
        id: 'pf-5',
        title: 'Veloce Cloud (US) — CRO & High-Converting Next.js Funnel',
        client: 'Veloce Cloud',
        category: 'Growth & SEO',
        metric: '+210% Demo Bookings',
        summary: 'Rebuilt their B2B SaaS marketing site and conversion flow, lifting visitor-to-demo conversion from 1.8% to 5.4%.',
        imageUrl: '/images/portfolio/veloce-cro.svg',
        tags: ['CRO', 'SEO', 'Web Development'],
      },
      {
        id: 'pf-6',
        title: 'Meridian FinTech (UK) — AI Triage & Support Copilot',
        client: 'Meridian FinTech',
        category: 'AI & Automation',
        metric: '45 hrs/wk Saved',
        summary: 'Connected HubSpot, Slack, and custom LLM enrichment agents to qualify and route inbound UK/US enterprise leads in under 8 seconds.',
        imageUrl: '/images/portfolio/meridian-ai.svg',
        tags: ['AI Automation', 'Workflow Automation'],
      },
    ],
  },
  resultsWall: {
    title: 'See It All Come Together.',
    subtitle: 'Verified growth metrics from founders and marketing leaders we partner with.',
    ctaText: "LET'S BUILD YOURS",
    items: [
      {
        id: 'rw-1',
        brand: 'Veloce AI',
        handle: '@veloce_ai',
        metric: '+210% Conversions',
        quote: 'Semantic Error redesigned our entire funnel and web stack in 14 days. Our inbound pipeline has never looked stronger.',
        platform: 'X',
      },
      {
        id: 'rw-2',
        brand: 'FinStack',
        handle: '@finstack_hq',
        metric: '45 hrs/wk Saved',
        quote: 'Zero manual copy-pasting between our CRM, billing, and Slack. Their AI workflow automation paid for itself in week one.',
        platform: 'LinkedIn',
      },
      {
        id: 'rw-3',
        brand: 'NexaCloud',
        handle: '@nexacloud',
        metric: '340% Organic Growth',
        quote: 'From technical SEO cleanup to programmatic landing pages, organic search is now our #1 acquisition channel.',
        platform: 'Case Study',
      },
      {
        id: 'rw-4',
        brand: 'Kinetix',
        handle: '@kinetix_io',
        metric: '4.6x ROAS',
        quote: 'Their combination of sharp ad creative, social distribution, and CRO landing pages completely transformed our CAC.',
        platform: 'X',
      },
      {
        id: 'rw-5',
        brand: 'PulseOps',
        handle: '@pulseops',
        metric: '3.2x Faster Ops',
        quote: 'We needed custom software that matched our exact workflow. Semantic Error delivered clean, fast, maintainable code.',
        platform: 'LinkedIn',
      },
      {
        id: 'rw-6',
        brand: 'AuraFlow',
        handle: '@auraflow',
        metric: '68% Auto-Resolved',
        quote: 'Our AI assistant now handles most tier-1 customer questions accurately while escalating complex ones with full context.',
        platform: 'Case Study',
      },
    ],
  },
  framework: {
    title: 'The Semantic Error Framework.',
    subtitle: 'A repeatable 3-phase system that aligns marketing, software, and automation.',
    steps: [
      {
        id: 'fw-1',
        number: '01',
        title: 'Diagnose & Architect',
        description:
          'We map your entire customer journey, tech stack, and operational bottlenecks to pinpoint the highest-ROI levers across marketing, CRO, and automation.',
        highlights: ['Full-funnel conversion & SEO audit', 'Tech stack & workflow bottleneck map', '90-day prioritized growth roadmap'],
      },
      {
        id: 'fw-2',
        number: '02',
        title: 'Build & Automate',
        description:
          'Our engineers and growth specialists ship high-speed websites, custom software, AI agents, and multi-channel campaigns in rapid weekly sprints.',
        highlights: ['High-converting web & custom software', 'AI & CRM workflow integrations', 'SEO, paid & social campaign launch'],
      },
      {
        id: 'fw-3',
        number: '03',
        title: 'Optimize & Compound',
        description:
          'We instrument every touchpoint with real-time analytics, run continuous A/B tests, and refine automations so your ROI compounds month over month.',
        highlights: ['Continuous CRO & A/B experimentation', 'Live KPI & attribution dashboards', 'Ongoing scaling & iteration'],
      },
    ],
  },
  pricing: {
    title: 'Transparent Engagement Models',
    subtitle: 'NDA & GDPR-compliant delivery with full UK & US business-hours overlap.',
    tiers: [
      {
        id: 'pr-1',
        name: 'Growth & Web Sprint',
        badge: 'Focused Launch',
        description: 'Ideal for UK & US companies needing a high-converting website, SEO foundation, or automation sprint.',
        price: '$3,500',
        priceNote: 'One-time sprint (or £2,750)',
        slotsText: 'Q1/Q2 Onboarding Open',
        ctaText: 'BOOK A SPRINT',
        ctaHref: '#talk-to-us',
        highlighted: false,
        features: [
          'Custom Next.js Website or Landing System',
          'Conversion Rate Optimization (CRO) Architecture',
          'Technical SEO & Analytics Setup',
          '1 Core Workflow / AI Automation',
          '10–14 Day Delivery Timeline',
          '100% IP & Source Code Ownership',
        ],
      },
      {
        id: 'pr-2',
        name: 'Full-Stack Growth Partner',
        badge: 'SAVE $2,000 / MO',
        description: 'Dedicated engineering, AI automation, SEO, and performance marketing for scaling B2B & e-commerce teams.',
        originalPrice: '$8,500',
        price: '$6,500',
        priceNote: 'per month (or £5,100/mo)',
        slotsText: 'Dedicated UK/US Slack & Weekly Calls',
        ctaText: 'HOP ON A QUICK CALL',
        ctaHref: '#talk-to-us',
        highlighted: true,
        features: [
          'All 10 Specialties On-Demand (Marketing, Dev & AI)',
          'Custom Software & AI Agent Development',
          'Ongoing SEO, Paid Media & Social Campaigns',
          'Continuous A/B Testing & CRO Sprints',
          'Dedicated Slack Channel & Weekly Strategy Calls',
          'Priority Engineering & Automation Bandwidth',
        ],
      },
    ],
  },
  process: {
    title: 'How it works',
    subtitle: 'From first call to live systems in days, not months.',
    steps: [
      {
        id: 'ps-1',
        number: '01',
        title: 'Discovery & Strategy',
        description: 'Tell us your goals, vision, and bottlenecks. Whether you are launching from scratch or scaling an existing system, we map out the right plan within 48 hours.',
        visualTag: 'DISCOVERY',
      },
      {
        id: 'ps-2',
        number: '02',
        title: 'Architecture & Blueprint',
        description: 'You receive a clear execution plan covering design, engineering, automation flows, and growth KPIs before we start building.',
        visualTag: 'BLUEPRINT',
      },
      {
        id: 'ps-3',
        number: '03',
        title: 'Rapid Build & Integration',
        description: 'We ship in transparent weekly milestones — staging links, live workflow demos, and campaign previews right in Slack.',
        visualTag: 'SHIPPING',
      },
      {
        id: 'ps-4',
        number: '04',
        title: 'Launch, Measure & Scale',
        description: 'We deploy to production, monitor real-time conversions and automation logs, and continuously optimize for higher ROI.',
        visualTag: 'SCALE',
      },
    ],
  },
  intakeForm: {
    title: "Let's Build Yours",
    subtitle: 'Serving businesses across the UK, USA & globally. Share your goals and we will reply within 24 hours.',
    submitText: 'SEND PROJECT INQUIRY',
    budgetOptions: [
      '$2,500 – $5,000 (£2,000 – £4,000)',
      '$5,000 – $10,000 (£4,000 – £8,000)',
      '$10,000 – $25,000 (£8,000 – £20,000)',
      '$25,000+ (£20,000+)',
    ],
  },
  reviews: {
    title: "Don't take our word for it.",
    subtitle: 'Trusted by founders, operators, and growth teams worldwide.',
    items: [
      {
        id: 'rv-1',
        quote: 'Semantic Error is the rare agency that understands both modern software engineering and performance marketing. They rebuilt our site and doubled our demo rate.',
        author: 'Marcus Chen',
        role: 'Founder & CEO',
        company: 'Veloce AI',
      },
      {
        id: 'rv-2',
        quote: 'Their AI and workflow automation team eliminated 45 hours of manual ops per week. Everything just runs reliably in the background.',
        author: 'Sarah Jenkins',
        role: 'Chief Operating Officer',
        company: 'FinStack',
      },
      {
        id: 'rv-3',
        quote: 'Our organic traffic grew 340% in four months. Their SEO and content architecture is miles ahead of traditional agencies.',
        author: 'David Alverez',
        role: 'VP of Growth',
        company: 'NexaCloud',
      },
      {
        id: 'rv-4',
        quote: 'Clean code, fast communication, and zero fluff. They shipped our custom client portal ahead of schedule.',
        author: 'Elena Rostova',
        role: 'Founder',
        company: 'PulseOps',
      },
      {
        id: 'rv-5',
        quote: 'We hired them for lead generation and CRO. Within 30 days our cost per qualified lead dropped by 42%.',
        author: 'Liam O’Connor',
        role: 'Head of Marketing',
        company: 'Kinetix',
      },
      {
        id: 'rv-6',
        quote: 'Having web dev, SEO, social media, and automation with one cohesive team saved us from managing four separate freelancers.',
        author: 'Priya Nair',
        role: 'Co-Founder',
        company: 'AuraFlow',
      },
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    subtitle: 'Clear answers before we kick off.',
    ctaText: 'GET IN TOUCH',
    items: [
      {
        id: 'fq-1',
        number: '01',
        question: 'How fast can Semantic Error launch a new website or automation system?',
        answer: 'Most focused web, CRO, or AI workflow sprints ship in 7 to 14 days. Larger custom software platforms are delivered in weekly production milestones.',
      },
      {
        id: 'fq-2',
        number: '02',
        question: 'Can we hire you for just one specialty (like SEO or AI Automation) instead of everything?',
        answer: 'Yes. Many clients start with a single high-impact engagement — such as Web Development, CRO, SEO, or AI Automation — and expand as results compound.',
      },
      {
        id: 'fq-3',
        number: '03',
        question: 'Do we own 100% of the code, designs, and automations you build?',
        answer: 'Absolutely. You retain full ownership of all source code, GitHub repositories, ad accounts, content assets, and automation workflows.',
      },
      {
        id: 'fq-4',
        number: '04',
        question: 'How do we update website content, pages, and images after launch?',
        answer: 'Every website we build includes a custom Admin Panel so you can edit text, swap images, publish blog posts, and manage pages anytime without touching code.',
      },
      {
        id: 'fq-5',
        number: '05',
        question: 'What industries do you work with?',
        answer: 'We partner with B2B SaaS, AI startups, e-commerce brands, service businesses, and ambitious agencies looking to modernize their digital growth stack.',
      },
    ],
  },
  sectionVisibility: {
    proofBar: true,
    pillars: true,
    specialties: true,
    portfolio: true,
    resultsWall: true,
    framework: true,
    pricing: true,
    process: true,
    intakeForm: true,
    reviews: true,
    faq: true,
  },
  pages: {
    about: {
      title: 'Engineering Growth for Modern Businesses',
      subtitle:
        'Semantic Error is a multidisciplinary digital agency where performance marketing, custom software, and AI automation converge.',
      heroImage: '',
      storyTitle: 'Why Semantic Error Exists',
      storyBody:
        'Most businesses hit a wall because their marketing agency does not understand software, and their dev shop does not understand conversion or growth.\n\nWe founded Semantic Error to bridge that gap. By uniting Digital Marketing, CRO, SEO, Lead Generation, Custom Software, Web Development, and AI Workflow Automation into one cohesive team, we build digital ecosystems that attract attention, convert visitors, and run operations automatically.',
      stats: [
        { label: 'Brands Scaled', value: '50+' },
        { label: 'Avg. Conversion Lift', value: '2.8x' },
        { label: 'Hours Automated / Mo', value: '4,200+' },
        { label: 'Client Rating', value: '4.9/5' },
      ],
      values: [
        {
          title: 'Systems Over Silos',
          description: 'Your website, CRM, ads, and AI workflows should talk to each other seamlessly.',
        },
        {
          title: 'Speed With Craft',
          description: 'We ship in days, not quarters — without sacrificing clean code or sharp design.',
        },
        {
          title: 'Measurable ROI',
          description: 'Every deliverable is tied to pipeline, traffic, conversion rate, or hours saved.',
        },
      ],
    },
    services: {
      title: '10 Specialties. One Unified Growth Engine.',
      subtitle:
        'Explore how Semantic Error combines marketing, engineering, and AI automation to scale your business.',
      heroImage: '',
      bottomCtaTitle: 'Not sure which specialty to start with?',
      bottomCtaText: 'Book a free 20-minute audit call and we will map out the highest-leverage first step for your business.',
    },
    caseStudies: {
      title: 'Our Work & Case Studies',
      subtitle: 'Deep dives into how we helped ambitious companies boost conversions, traffic, and operational speed.',
      featuredTitle: 'Veloce AI — +210% Demo Conversions in 14 Days',
      featuredSummary:
        'By combining a complete Next.js web rebuild, Conversion Rate Optimization, and automated HubSpot lead routing, Veloce AI tripled qualified enterprise demos while cutting manual lead triage to zero.',
      featuredMetric: '+210% Demo Bookings',
      featuredImage: '',
    },
    contact: {
      title: "Let's Build Something Extraordinary",
      subtitle: 'Partnering with UK & USA founders, marketing leaders, and operations teams. Share your goals below.',
      officeHours: 'Mon – Fri · 8:00 AM – 6:00 PM GMT / EST overlap',
      responseTime: 'Under 24 hours',
      calendlyUrl: '',
    },
    privacyPolicy: {
      effectiveDate: 'December 19, 2026',
      title: 'Privacy Policy',
      body: `Semantic Error ("we", "our", or "us") respects your privacy and is committed to protecting the personal information you share with us.\n\n1. Information We Collect\nWhen you submit a project inquiry or contact form on our website, we collect your name, email address, company name, and project details solely to respond to your request and deliver our services.\n\n2. How We Use Information\nWe use your information to communicate with you, prepare project proposals, improve our website experience, and fulfill contractual obligations. We never sell or rent your personal data to third parties.\n\n3. Cookies & Analytics\nWe may use essential cookies for admin authentication and privacy-respecting analytics to understand site performance.\n\n4. Data Security & Retention\nWe implement industry-standard security measures to safeguard your data and retain inquiry records only as long as necessary.\n\n5. Contact Us\nIf you have any questions about this Privacy Policy, email us at hello@semanticerror.agency.`,
    },
    personalBranding: {
      badge: 'Founder & Executive Authority',
      title: 'Personal Branding & Video Production That Builds Authority',
      subtitle:
        'We help UK & US founders, executives, and B2B leaders turn their expertise into a high-trust personal brand — combining positioning, ghostwriting, and high-retention video editing.',
      heroImage: '',
      stats: [
        { label: 'Organic Followers Grown', value: '250K+' },
        { label: 'Monthly Content Output', value: '20+ Assets' },
        { label: 'Avg. Inbound Lift', value: '3.5x' },
        { label: 'Turnaround Time', value: '48 Hours' },
      ],
      deliverables: [
        {
          title: 'Founder Positioning & Content Strategy',
          description:
            'We extract your unique insights in one 45-minute monthly call and map out authority pillars for LinkedIn, X, and YouTube.',
        },
        {
          title: 'High-Retention Video Editing',
          description:
            'Studio-grade editing for YouTube, LinkedIn native video, and vertical Shorts/Reels with custom motion graphics, sound design, and captions.',
        },
        {
          title: 'Executive Ghostwriting & Distribution',
          description:
            'Daily founder-voice posts, carousels, and hooks written to attract qualified UK & US buyers, investors, and top talent.',
        },
      ],
      processSteps: [
        {
          number: '01',
          title: 'Voice & Positioning Audit',
          description:
            'We define your ICP, content angles, and visual identity so every post and video looks unmistakably yours.',
        },
        {
          number: '02',
          title: 'Monthly 45-Min Recording',
          description:
            'You show up for one guided interview a month — no scripting or staring at blank pages.',
        },
        {
          number: '03',
          title: 'Editing, Design & Writing',
          description:
            'Our editors and strategists turn raw footage into polished long-form videos, short-form clips, and LinkedIn/X threads.',
        },
        {
          number: '04',
          title: 'Publish, Track & Convert',
          description:
            'We schedule, optimize hooks, and connect your personal brand directly to high-converting landing pages and lead capture.',
        },
      ],
      packageTitle: 'Executive Personal Brand Retainer',
      packagePrice: '$2,950 / mo',
      packageFeatures: [
        '12–16 Edited Short-Form Videos (Reels, Shorts, LinkedIn)',
        '2–4 Long-Form YouTube / Podcast Edits with Thumbnails',
        '20 Ghostwritten LinkedIn & X Posts per Month',
        '1 Monthly 45-Minute Content Extraction Call',
        'Dedicated Slack Channel & 48-Hour Edit Turnaround',
      ],
    },
  },
  customPages: [],
  blogPosts: [
    {
      id: 'bp-0',
      slug: 'full-stack-digital-marketing-ai-automation-growth-blueprint-uk-us',
      title: 'The Complete 2026 Digital Marketing, AI Automation & Web Engineering Blueprint for UK & US Businesses',
      excerpt:
        'How high-growth companies in the UK and USA combine Search Engine Optimization (SEO), Conversion Rate Optimization (CRO), PPC Advertising, Custom Software Development, and AI Workflow Automation into one predictable revenue engine.',
      content: `## Why Disconnected Agencies Fail Modern UK & US Businesses

Most ambitious companies across the UK and USA hit the same invisible ceiling as they scale. They hire one agency for **Digital Marketing**, a separate freelancer for **Web Development**, another vendor for **Search Engine Optimization (SEO)**, and a fourth contractor for **Video Editing** or **PPC Advertising**. The result is a fragmented digital footprint where ads drive clicks to slow landing pages, leads wait hours for a manual reply, and no single system tracks what actually produces revenue.

A unified **Business Growth Strategy** solves this problem by treating acquisition, conversion, software, and automation as one connected architecture. When your website, CRM, paid media, and **AI Automation** pipelines share data in real time, every marketing dollar works harder and your team reclaims dozens of manual hours every week.

## 1. Search Engine Optimization (SEO) & AI Search Visibility

**Search Engine Optimization (SEO)** in 2026 is no longer just about stuffing keywords into thin blog posts. Modern buyers in London, New York, Austin, and Manchester research vendors across Google Search, Google AI Overviews, ChatGPT, and Perplexity before ever booking a discovery call.

### Technical SEO & Core Web Vitals
Search engines and AI crawlers reward websites that are fast, crawlable, and structurally clear:
- **Sub-Second Performance:** Clean **Web Development** using modern frameworks like Next.js ensures fast Largest Contentful Paint (LCP) and zero layout shift.
- **Structured Data (JSON-LD):** Explicit Organization, ProfessionalService, and BlogPosting schema helps Google and answer engines verify your brand entity and service catalog.
- **Clean Architecture:** Valid XML sitemaps, precise robots.txt directives, and self-referencing canonical URLs prevent index bloat and ensure every high-value service page gets indexed.

### Topical Authority & High-Intent Content
To capture commercial intent, pair technical precision with deep, experience-backed content. Answer the exact questions your buyers ask during procurement—covering pricing models, implementation timelines, compliance, and measurable ROI—rather than publishing generic fluff.

## 2. Conversion Rate Optimization (CRO) & High-Performing Web Development

Traffic without conversion is wasted budget. Before scaling paid or organic acquisition, **Conversion Rate Optimization (CRO)** ensures your website turns visitors into qualified pipeline.

### What High-Converting B2B Websites Do Differently
- **Outcome-First Hero Messaging:** State exactly who you help, what problem you solve, and the measurable result in the first five seconds.
- **Low-Friction Lead Capture:** Replace 15-field interrogation forms with clean, focused inquiry flows that invite prospects to share their goals and book a strategy call.
- **Proof Above the Fold:** Surface verified client metrics, recognizable brand logos, and concise founder testimonials directly beneath your primary call to action.
- **Dedicated Landing Systems:** Never send paid search or social traffic to a generic homepage. Build dedicated, fast-loading landing pages tailored to each service and buyer persona.

When **Web Development** and **CRO** work together, lifting a landing page conversion rate from 1.8% to 4.5% effectively cuts your customer acquisition cost in half without spending an extra pound or dollar on ads.

## 3. PPC Advertising & Targeted Lead Generation Systems

Organic growth compounds over months, while **PPC Advertising** and structured **Lead Generation** deliver qualified conversations this week.

### Precision Paid Acquisition (Google, LinkedIn & Meta)
- **High-Intent Google Search:** Capture buyers actively searching for solutions in your category across UK and US markets, backed by tight negative-keyword hygiene and conversion-value tracking.
- **LinkedIn & Meta Retargeting:** Stay top-of-mind with decision-makers who visited your case studies or pricing page, using sharp creative and social proof rather than generic banner ads.
- **Automated Lead Routing:** Every form submission should trigger instant CRM creation, lead enrichment, and immediate confirmation emails so no warm prospect goes cold.

## 4. Social Media Marketing, Video Editing & Personal Branding

B2B buyers increasingly buy from people they trust before they trust a corporate logo. Combining **Social Media Marketing**, **Video Editing**, and **Personal Branding** turns founders and executives into category authorities.

### Why Video-First Authority Wins Attention
- **High-Retention Video Editing:** Long-form YouTube breakdowns, SaaS product walkthroughs, and punchy 30-to-60-second vertical clips (Reels, Shorts, LinkedIn native video) communicate expertise faster than static text.
- **Founder & Executive Personal Branding:** A single 45-minute monthly recording session can be transformed into 15+ short-form videos and 20+ ghostwritten LinkedIn and X posts that attract inbound enterprise deals, partnerships, and top talent.
- **Consistent Distribution:** Pairing organic **Social Media Marketing** with paid amplification guarantees your best ideas reach your ideal customer profile every week.

## 5. Custom Software Development, AI Automation & Workflow Automation

Growth breaks manual operations. Once your marketing and **Lead Generation** engine starts producing consistent volume, spreadsheets and manual copy-pasting become your biggest bottleneck.

### Custom Software Development Built Around Your Operations
Off-the-shelf SaaS tools rarely fit every nuance of a growing business. **Custom Software Development**—such as tailored client portals, internal CRMs, inventory or POS systems, and executive billing dashboards—eliminates tool sprawl and gives your team a single source of truth.

### AI Automation & Workflow Automation in Practice
- **Instant Lead Triage & Enrichment:** When a prospect submits an inquiry, **AI Automation** can summarize their requirements, enrich company context, draft a tailored follow-up, and alert your sales channel in Slack within seconds.
- **Zero-Touch Client Onboarding:** **Workflow Automation** connects your CRM, invoicing system, project management board, and cloud storage so creating a client automatically generates their workspace, welcome email, and invoice link.
- **AI Support & Knowledge Copilots:** Custom LLM assistants trained on your documentation resolve repetitive tier-1 customer questions accurately while escalating complex tickets with full context.

Teams that implement **AI Automation** and **Workflow Automation** routinely save 30 to 45+ operational hours every week while responding to prospects faster than competitors.

## 6. Putting It All Together: A 90-Day Business Growth Strategy

If you are planning your next quarter in the UK or USA, avoid trying to fix everything randomly. Follow a sequenced **Business Growth Strategy**:

### Days 1–30: Foundation, Web Development & CRO
- Audit your positioning, conversion leaks, and analytics tracking.
- Ship a fast, **CRO**-engineered website with clear service pages and frictionless lead capture.
- Configure **Search Engine Optimization (SEO)** fundamentals: schema markup, XML sitemaps, canonicals, and Core Web Vitals.

### Days 31–60: Traffic, Video & Lead Generation
- Launch targeted **PPC Advertising** campaigns on Google and LinkedIn aimed at high-intent landing pages.
- Kick off founder **Personal Branding** and **Video Editing** workflows to build organic trust and social proof.
- Publish deep, helpful guides targeting core commercial keywords.

### Days 61–90: AI Automation, Custom Software & Scale
- Connect your website, CRM, email notifications, and invoicing using **Workflow Automation**.
- Deploy **AI Automation** agents for lead qualification and internal reporting.
- Double down on the channels delivering the lowest cost per qualified opportunity.

## 7. UK & US Market Benchmarks: What Actually Moves the Needle

Operating across both the **UK** (London, Manchester, Birmingham, Edinburgh) and the **USA** (New York, San Francisco, Austin, Chicago) requires understanding how enterprise and SMB buyers evaluate agencies. Procurement teams in both regions look for three non-negotiables: speed to measurable ROI, transparent ownership of intellectual property, and strict data compliance.

### Full Ownership & Zero Vendor Lock-In
Whether we are delivering **Web Development**, **Custom Software Development**, or **Workflow Automation**, your business should own 100% of the source code, GitHub repositories, ad accounts, analytics properties, and content assets from day one. Agencies that hold client websites or ad accounts hostage create unnecessary operational risk.

### How Each Specialty Contributes to Pipeline
- **Digital Marketing & Business Growth Strategy:** Aligns messaging, pricing, and channel allocation around customer lifetime value (LTV) and payback period rather than vanity impressions.
- **Search Engine Optimization (SEO) & Content:** Builds compounding, high-intent organic traffic across Google Search and AI answer engines without paying for every click.
- **PPC Advertising & Lead Generation:** Generates immediate, predictable deal flow by targeting commercial-intent search terms and decision-makers on Google, LinkedIn, and Meta.
- **Conversion Rate Optimization (CRO) & Web Development:** Turns existing traffic into booked calls and product signups by removing friction, speeding up page loads, and clarifying value propositions.
- **Social Media Marketing, Video Editing & Personal Branding:** Builds human trust at scale so prospects arrive on your discovery calls already familiar with your expertise and methodology.
- **Custom Software Development, AI Automation & Workflow Automation:** Eliminates repetitive manual tasks, connects your sales and finance stack, and gives leadership real-time visibility into revenue and client delivery.

### Measuring Success Without Vanity Metrics
Instead of reporting raw clicks or follower counts in isolation, track four core numbers every month:
- **Cost Per Qualified Opportunity (CPQO):** Total acquisition spend divided by sales-qualified meetings.
- **Visitor-to-Lead Conversion Rate:** Percentage of target landing page visitors who submit an inquiry or book a call.
- **Speed to Lead:** Time elapsed between a prospect submitting a form and receiving a personalized response (under 60 seconds with **AI Automation**).
- **Operational Hours Saved:** Weekly manual hours eliminated through **Custom Software Development** and **Workflow Automation**.

## Frequently Asked Questions

### How fast can a business launch a unified web, marketing, and automation system?
Focused **Web Development**, **CRO**, and **Workflow Automation** sprints typically launch within 10 to 14 days, while ongoing **SEO**, **PPC Advertising**, and **Personal Branding** compound month over month.

### Should we start with SEO, PPC Advertising, or AI Automation first?
If your website converts poorly, start with **Web Development** and **CRO** so traffic isn't wasted. If your site already converts well, pair **PPC Advertising** for immediate pipeline with **SEO** and **AI Automation** for long-term margin and efficiency.

### Why work with one full-stack agency instead of separate freelancers?
When **Digital Marketing**, **Custom Software Development**, **Video Editing**, and **AI Automation** live under one roof, every system shares the same strategy, data, and accountability—eliminating handoff delays and finger-pointing.`,
      category: 'Business Growth Strategy',
      author: 'Naiyemur Rahman · Semantic Error',
      publishedAt: '2026-12-21',
      published: true,
    },
    {
      id: 'bp-1',
      slug: 'how-ai-workflow-automation-saves-40-hours-a-week',
      title: 'How AI Workflow Automation Saves Growing Teams 40+ Hours a Week',
      excerpt:
        'A practical blueprint for connecting your CRM, inbox, and internal tools with LLM-powered triage and zero-touch onboarding.',
      content:
        'Manual data entry, slow lead follow-ups, and fragmented tools silently drain growth teams.\n\nAt Semantic Error, we design workflow automations that connect your web forms, CRM, Slack, and billing systems with intelligent AI agents. Within seconds of a lead submitting a form, the system enriches their company profile, scores intent, drafts a personalized response, and routes the opportunity to the right owner.\n\nStart by auditing your three most repetitive weekly tasks — then automate the handoffs.',
      category: 'AI Automation',
      author: 'Semantic Error Team',
      publishedAt: '2026-12-10',
      published: true,
    },
    {
      id: 'bp-2',
      slug: 'cro-checklist-turning-website-traffic-into-leads',
      title: 'The 2026 CRO Checklist: Turning Website Visitors Into Qualified Leads',
      excerpt:
        'Traffic without conversion is wasted budget. Here are the 5 highest-impact landing page fixes we apply for every client.',
      content:
        'Most B2B websites suffer from vague headlines, buried social proof, and high-friction forms.\n\n1. State the exact outcome in the hero headline.\n2. Place verifiable client proof directly below the fold.\n3. Pair every primary CTA with a low-friction next step.\n4. Optimize Core Web Vitals so pages load in under 1 second.\n5. Continuously A/B test offers and messaging.',
      category: 'CRO & Growth',
      author: 'Semantic Error Team',
      publishedAt: '2026-12-04',
      published: true,
    },
  ],
  footer: {
    bigHeadline: 'Ready when you are.',
    emailLabel: 'For queries:',
    copyright: 'All Rights Reserved | Semantic Error 2026',
    socials: [
      { id: 'soc-1', label: 'LinkedIn', href: 'https://linkedin.com/in/dmnaimrahman' },
      { id: 'soc-2', label: 'X (Twitter)', href: 'https://x.com' },
      { id: 'soc-3', label: 'GitHub', href: 'https://github.com/dmnaimrahman' },
      { id: 'soc-4', label: 'YouTube', href: 'https://youtube.com' },
    ],
  },
};
