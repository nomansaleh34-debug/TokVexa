export interface Feature {
  id: string;
  title: string;
  desc: string;
}

export interface FAQ {
  id: string;
  q: string;
  a: string;
}

export interface LandingPageContent {
  heroTitle: string;
  heroSubtitle: string;
  features: Feature[];
  faq: FAQ[];
}

export interface SEOConfig {
  title: string;
  description: string;
  keywords: string;
  verificationCode: string;
  robotsRules: string;
  sitemapPages: string[];
  landingPageContent: LandingPageContent;
}

export interface AuditIssue {
  type: "success" | "warning" | "error";
  title: string;
  desc: string;
}

export interface AuditResult {
  score: number;
  issues: AuditIssue[];
}
