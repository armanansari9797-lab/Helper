/**
 * CivicAssist AI - TypeScript Type Definitions
 */

export type ActiveTab =
  | 'schemes'
  | 'eligibility'
  | 'checklist'
  | 'guidance'
  | 'voice'
  | 'locator'
  | 'scam_alert'
  | 'dashboard'
  | 'advisor';

export type AppLanguage = 'English' | 'Hindi' | 'Marathi';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  preferredLanguage?: AppLanguage;
  state?: string;
  city?: string;
  district?: string;
  zipCode?: string;
  rasayaniSector?: string;
  isRasayaniResident?: boolean;
  age?: number;
  occupation?: string;
  annualIncome?: number;
  category?: string;
  createdAt: string;
  updatedAt?: string;
}

export type EligibilityStatus = 'Eligible' | 'Possibly Eligible' | 'Not Eligible';

export interface SchemeEligibilityBreakdown {
  criteria: string;
  satisfied: boolean | 'maybe';
  detail: string;
}

export interface GovScheme {
  id: string;
  name: string;
  nameRegional?: string;
  category: 'Agriculture' | 'Education & Scholarships' | 'Healthcare' | 'Housing' | 'Pension & Social Security' | 'Women & Child' | 'Skill & Employment' | 'Business & Loans';
  sponsor: 'Central Government' | 'State Government' | 'Central & State Government';
  targetStates?: string[];
  description: string;
  benefitsSummary: string;
  benefitAmount?: string;
  eligibilitySummary: string;
  minAge?: number;
  maxAge?: number;
  targetOccupations?: string[];
  maxIncome?: number;
  requiredDocuments: string[];
  officialPortalUrl: string;
  processingDays: number;
  steps: { stepNumber: number; title: string; description: string; expectedDays: number }[];
  tags: string[];
}

export interface SchemeFilter {
  age?: number;
  state?: string;
  occupation?: string;
  income?: number;
  category?: string;
  gender?: 'All' | 'Male' | 'Female' | 'Transgender';
  disabilityStatus?: boolean;
  searchQuery?: string;
  selectedCategory?: string;
}

export interface EligibilityResult {
  schemeName: string;
  status: EligibilityStatus;
  confidenceScore: number;
  headlineReason: string;
  detailedBreakdown: SchemeEligibilityBreakdown[];
  estimatedBenefits: string;
  keyDocumentsRequired: string[];
  applicationPortal: string;
  estimatedProcessingTime: string;
  recommendedNextStep: string;
}

export interface ApplicationStep {
  stepNumber: number;
  phase: 'Registration' | 'Form Filling' | 'Document Upload' | 'Verification' | 'Submission & Sanction';
  title: string;
  description: string;
  actionsRequired: string[];
  expectedDays: number;
  officialLinks?: string[];
  tip?: string;
}

export interface ApplicationGuide {
  schemeName: string;
  officialAgency: string;
  officialPortalUrl: string;
  totalEstimatedDays: number;
  fees: string;
  offlineCenterOption?: string;
  steps: ApplicationStep[];
  importantHelplines: string[];
}

export type RiskLevel = 'High' | 'Medium' | 'Safe';

export interface ScamAnalysisResult {
  riskLevel: RiskLevel;
  verdict: string;
  riskScore: number; // 0 to 100
  redFlagsDetected: string[];
  safeIndicators: string[];
  explanation: string;
  officialDomainVerification: {
    isOfficialGovDomain: boolean;
    domainExtracted?: string;
    legitimateDomainRecommendation?: string;
  };
  recommendedActions: string[];
  reportingHelpline: string;
}

export type CaseStatus = 'submitted' | 'under_review' | 'action_required' | 'approved' | 'completed';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  required: boolean;
  notes?: string;
}

export interface ServiceCase {
  id: string;
  userId: string;
  title: string;
  agency: string;
  caseNumber?: string;
  category: string;
  status: CaseStatus;
  submissionDate?: string;
  estimatedCompletionDate?: string;
  notes?: string;
  checklist?: ChecklistItem[];
  officialPortalUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface SavedSchemeItem {
  id: string;
  userId: string;
  schemeId: string;
  schemeName: string;
  category: string;
  benefitsSummary: string;
  portalUrl: string;
  savedAt: string;
}

export interface GovNotification {
  id: string;
  title: string;
  message: string;
  category: 'Deadline' | 'New Scheme' | 'e-KYC' | 'Verification' | 'Alert';
  date: string;
  isUrgent?: boolean;
  linkTab?: ActiveTab;
}

export interface GroundedPlace {
  title: string;
  uri?: string;
  address?: string;
  category?: 'CSC' | 'Government Hospital' | 'Ration Office' | 'Municipal Office' | 'Government Service Centre' | 'Other';
  snippet?: string;
  distanceEstimate?: string;
  phone?: string;
}

export interface SavedOffice {
  id: string;
  userId: string;
  name: string;
  category: string;
  address?: string;
  mapsUri?: string;
  notes?: string;
  createdAt: string;
}

export interface CustomChecklist {
  id: string;
  userId: string;
  title: string;
  category: string;
  items: ChecklistItem[];
  completed: boolean;
  estimatedFee?: string;
  processingTime?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language?: AppLanguage;
  audioGenerated?: boolean;
  timestamp: string;
}
