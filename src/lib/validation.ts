// Shared validation constants and helpers synchronized with firebase-blueprint.json and firestore.rules

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LIMITS = {
  uidMin: 1,
  uidMax: 128,
  cityIdMin: 1,
  cityIdMax: 64,
  displayNameMin: 1,
  displayNameMax: 100,
  emailMin: 3,
  emailMax: 254,
  photoUrlMax: 512,
  cityNameMin: 2,
  cityNameMax: 80,
  brandNameMin: 2,
  brandNameMax: 100,
  notesMax: 500,
} as const;

export const SOLUTION_TIERS = ['startup', 'growing', 'enterprise'] as const;
export type SolutionTier = (typeof SOLUTION_TIERS)[number];

export const SOLUTION_LABELS: Record<SolutionTier, string> = {
  startup: 'Startups & Local Gems',
  growing: 'Growing Brands',
  enterprise: 'Global Enterprise',
};

export const LAUNCH_TIMELINES = ['asap', '1_3_months', '3_6_months', 'exploring'] as const;
export type LaunchTimeline = (typeof LAUNCH_TIMELINES)[number];

export const TIMELINE_LABELS: Record<LaunchTimeline, string> = {
  asap: 'As soon as possible (4 weeks)',
  '1_3_months': '1–3 months',
  '3_6_months': '3–6 months',
  exploring: 'Just exploring',
};

export const INQUIRY_STATUSES = ['submitted', 'withdrawn'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export function slugifyCityId(cityName: string): string {
  return cityName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, LIMITS.cityIdMax);
}

export function isValidId(value: string, maxLen = LIMITS.uidMax): boolean {
  return value.length >= 1 && value.length <= maxLen && ID_PATTERN.test(value);
}

export function isValidEmail(value: string): boolean {
  return value.length >= LIMITS.emailMin && value.length <= LIMITS.emailMax && EMAIL_PATTERN.test(value);
}

export function sanitizePhotoUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (trimmed.length === 0 || trimmed.length > LIMITS.photoUrlMax) return undefined;
  if (!trimmed.startsWith('https://')) return undefined;
  return trimmed;
}

export interface InquiryInput {
  brandName: string;
  cityName: string;
  solutionTier: SolutionTier;
  launchTimeline: LaunchTimeline;
  notes?: string;
}

export function validateInquiryInput(input: InquiryInput): {
  valid: boolean;
  error?: string;
  sanitized?: {
    brandName: string;
    cityName: string;
    solutionTier: SolutionTier;
    launchTimeline: LaunchTimeline;
    notes?: string;
  };
} {
  const brandName = input.brandName.trim();
  const cityName = input.cityName.trim();
  const notes = input.notes?.trim() ?? '';

  if (brandName.length < LIMITS.brandNameMin || brandName.length > LIMITS.brandNameMax) {
    return {
      valid: false,
      error: `Brand name must be between ${LIMITS.brandNameMin} and ${LIMITS.brandNameMax} characters.`,
    };
  }

  if (cityName.length < LIMITS.cityNameMin || cityName.length > LIMITS.cityNameMax) {
    return {
      valid: false,
      error: `City name must be between ${LIMITS.cityNameMin} and ${LIMITS.cityNameMax} characters.`,
    };
  }

  if (!SOLUTION_TIERS.includes(input.solutionTier)) {
    return { valid: false, error: 'Please select a valid growth stage.' };
  }

  if (!LAUNCH_TIMELINES.includes(input.launchTimeline)) {
    return { valid: false, error: 'Please select a valid launch timeline.' };
  }

  if (notes.length > LIMITS.notesMax) {
    return { valid: false, error: `Notes must be ${LIMITS.notesMax} characters or fewer.` };
  }

  const sanitized: {
    brandName: string;
    cityName: string;
    solutionTier: SolutionTier;
    launchTimeline: LaunchTimeline;
    notes?: string;
  } = {
    brandName,
    cityName,
    solutionTier: input.solutionTier,
    launchTimeline: input.launchTimeline,
  };

  if (notes.length > 0) {
    sanitized.notes = notes;
  }

  return { valid: true, sanitized };
}

export function validateDisplayName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < LIMITS.displayNameMin || trimmed.length > LIMITS.displayNameMax) {
    return null;
  }
  return trimmed;
}

export const CHEF_REQUEST_LIMITS = {
  chefNameMin: 2,
  chefNameMax: 100,
  phoneMax: 30,
  cuisineConceptMin: 2,
  cuisineConceptMax: 100,
  cityNameMin: 2,
  cityNameMax: 80,
  messageMax: 800,
  gmailMessageIdMax: 128,
} as const;

export const CHEF_REQUEST_STATUSES = ['pending', 'approved', 'declined'] as const;
export type ChefRequestStatus = (typeof CHEF_REQUEST_STATUSES)[number];

export interface ChefRequestInput {
  chefName: string;
  phone?: string;
  cuisineConcept: string;
  cityName: string;
  message?: string;
}

export function validateChefRequestInput(input: ChefRequestInput): {
  valid: boolean;
  error?: string;
  sanitized?: {
    chefName: string;
    phone?: string;
    cuisineConcept: string;
    cityName: string;
    message?: string;
  };
} {
  const chefName = input.chefName.trim();
  const phone = input.phone?.trim() ?? '';
  const cuisineConcept = input.cuisineConcept.trim();
  const cityName = input.cityName.trim();
  const message = input.message?.trim() ?? '';

  if (chefName.length < CHEF_REQUEST_LIMITS.chefNameMin || chefName.length > CHEF_REQUEST_LIMITS.chefNameMax) {
    return {
      valid: false,
      error: `Chef name must be between ${CHEF_REQUEST_LIMITS.chefNameMin} and ${CHEF_REQUEST_LIMITS.chefNameMax} characters.`,
    };
  }
  if (phone.length > CHEF_REQUEST_LIMITS.phoneMax) {
    return {
      valid: false,
      error: `Phone number must be ${CHEF_REQUEST_LIMITS.phoneMax} characters or fewer.`,
    };
  }
  if (
    cuisineConcept.length < CHEF_REQUEST_LIMITS.cuisineConceptMin ||
    cuisineConcept.length > CHEF_REQUEST_LIMITS.cuisineConceptMax
  ) {
    return {
      valid: false,
      error: `Cuisine or concept must be between ${CHEF_REQUEST_LIMITS.cuisineConceptMin} and ${CHEF_REQUEST_LIMITS.cuisineConceptMax} characters.`,
    };
  }
  if (cityName.length < CHEF_REQUEST_LIMITS.cityNameMin || cityName.length > CHEF_REQUEST_LIMITS.cityNameMax) {
    return {
      valid: false,
      error: `City must be between ${CHEF_REQUEST_LIMITS.cityNameMin} and ${CHEF_REQUEST_LIMITS.cityNameMax} characters.`,
    };
  }
  if (message.length > CHEF_REQUEST_LIMITS.messageMax) {
    return {
      valid: false,
      error: `Message must be ${CHEF_REQUEST_LIMITS.messageMax} characters or fewer.`,
    };
  }

  const sanitized: {
    chefName: string;
    phone?: string;
    cuisineConcept: string;
    cityName: string;
    message?: string;
  } = {
    chefName,
    cuisineConcept,
    cityName,
  };

  if (phone.length > 0) sanitized.phone = phone;
  if (message.length > 0) sanitized.message = message;

  return { valid: true, sanitized };
}
