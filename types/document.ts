export interface EducationEntry {
  year: string;
  month: string;
  content: string;
}

export interface CareerEntry {
  year: string;
  month: string;
  content: string;
}

export interface LicenseEntry {
  year: string;
  month: string;
  content: string;
}

export interface Resume {
  furigana: string;
  name: string;
  birthdate: string;
  gender: string;
  age: string;
  address_zip: string;
  address: string;
  phone: string;
  mobile: string;
  email: string;
  education: EducationEntry[];
  career: CareerEntry[];
  awards: string;
  licenses: LicenseEntry[];
  health: string;
  dependents: string;
  spouse: string;
  spouse_support: string;
  notes: string;
}

export interface JobEntry {
  company: string;
  period: string;
  employment_type: string;
  capital: string;
  employees: string;
  business: string;
  main_clients: string;
  main_products: string;
  sales_style: string;
  duties: string;
  achievements: string;
}

export interface CareerSheet {
  date: string;
  name: string;
  summary: string;
  skills: string[];
  jobs: JobEntry[];
  qualifications: string[];
  self_pr: string;
}

export interface GeneratedDocuments {
  resume: Resume;
  career_sheet: CareerSheet;
}
