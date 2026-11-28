import type { Recommendation } from "./types";

/** Subset of the FATF 40 Recommendations covered by the MVP. Summaries are paraphrased for training use. */
export const RECOMMENDATIONS: Recommendation[] = [
  { id: "R.1", title: "Assessing risks & applying a risk-based approach", summary: "Identify, assess and understand ML/TF risks; allocate resources and apply measures commensurate with those risks." },
  { id: "R.10", title: "Customer due diligence", summary: "Identify and verify customers and beneficial owners, understand the purpose of the relationship and conduct ongoing monitoring." },
  { id: "R.11", title: "Record keeping", summary: "Keep transaction records and CDD information for at least five years." },
  { id: "R.12", title: "Politically exposed persons", summary: "Apply enhanced measures to PEPs, their family members and close associates: senior management approval, source of wealth/funds, enhanced monitoring." },
  { id: "R.13", title: "Correspondent banking", summary: "Assess respondent institutions' controls, obtain senior approval, understand responsibilities; prohibit shell banks; manage payable-through accounts." },
  { id: "R.15", title: "New technologies & virtual assets", summary: "Assess risks of new products and technologies; regulate and supervise VASPs, applying the full set of preventive measures." },
  { id: "R.16", title: "Wire transfers (Travel Rule)", summary: "Accurate originator and beneficiary information must accompany wire transfers and virtual asset transfers." },
  { id: "R.18", title: "Internal controls", summary: "Implement AML/CFT programmes: compliance management, screening, training and independent audit function." },
  { id: "R.19", title: "Higher-risk countries", summary: "Apply enhanced due diligence to relationships and transactions with countries called for by the FATF." },
  { id: "R.20", title: "Reporting suspicious transactions", summary: "Promptly report suspicions that funds are proceeds of crime or related to TF to the FIU." },
  { id: "R.21", title: "Tipping-off & confidentiality", summary: "Protect reporting staff and prohibit disclosing that an STR is being filed." },
  { id: "R.24", title: "Transparency of legal persons", summary: "Adequate, accurate and up-to-date beneficial ownership information on companies must be available." },
  { id: "R.25", title: "Transparency of legal arrangements", summary: "Trustees must hold adequate, accurate and current information on settlors, trustees, protectors and beneficiaries." },
];

export const getRec = (id: string) => RECOMMENDATIONS.find((r) => r.id === id);
