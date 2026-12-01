export type ProductCategory = "Fresh Vegetables" | "Tropical Fruits" | "Palm Oil";
export const ADMIN_STORAGE_KEY = '@admin_v1_data';
export const STUDENT_STORAGE_KEY = '@student_v1_data';
export const TEACHER_STORAGE_KEY = '@teacher_v1_data';
export const CURRENT_STORAGE_KEY = 'portal_user';
export const LOGGED_ADMIN_STORAGE_KEY = 'portal_admin';
export const LOGGED_TEACHER_STORAGE_KEY = 'portal_teacher';

export interface LabSpec {
  parameter: string;
  standard: string;
  result: string;
  method: string;
}



export interface HybridProduct {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  image: string;
  description: string;
  origin: string;
  harvestSeason: string;
  shelfLife: string;
  storageTemp: string;
  // Retail Specs
  retailPriceUSD: number;
  retailUnit: string;
  weightKg: number;
  retailDimensions: string;
  // Wholesale / Export Specs
  wholesalePriceUSD: number;
  wholesaleUnit: string;
  wholesaleDimensions: string;
  moq: string;
  containerCapacity: string;
  certifications: string[];
  labAnalysis?: LabSpec[]; // Optional: Rendered for Palm Oil products
}


export interface SavedOrder {
  orderRef: string;
  date: string;
  totalFormatted: string;
  status: string;
}


export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  companyName?: string;
  accountType: "retail" | "wholesale";
  role: "buyer" | "admin";
  kybStatus?: "unverified" | "pending" | "verified";
  // Saved Export & Shipping Preferences
  country?: string;
  address?: string;
  destinationPort?: string;
  preferredIncoterm?: "FOB" | "CIF" | "CFR";
  orderHistory?: SavedOrder[];
}


export interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

// 2. Contact form fields (adjust field names to match your inputs)
export interface ContactFormData {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

// 3. Props interface for FAQSectionWithContact
export interface FAQSectionWithContactProps {
  faqData: FAQItem[];
  toggleAccordion: (id: number) => void;
  handleFormSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  openIds: number[];
  isModalOpen: boolean;
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  formData: ContactFormData;
  setFormData: React.Dispatch<React.SetStateAction<ContactFormData>>;
  isSubmitted: boolean;
}

export interface BranchCardProps {
  title: string;
  address: string;
  phone: string;
  email: string;
  embedUrl: string;
  mapsLink: string;
}


export interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

export interface FormButtonsProps {
  onAmuwoClick?: () => void;
  onOkotaClick?: () => void;
}
