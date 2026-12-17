export interface HomeLoanFaqItem {
  question: string;
  answer: string;
}

export interface HomeLoanConfigChip {
  id: string;
  bhk: string;
  priceLabel: string;
  price: number;
  area: string;
}

export interface HomeLoanProject {
  id: string;
  title: string;
  developer: string;
  locality: string;
  rera: boolean;
  image: string;
  possession: string;
  price: number;
  priceLabel: string;
  configs: HomeLoanConfigChip[];
  mobileTypes: string;
  mobilePrice: string;
  mobileArea: string;
}

export interface HomeLoanStep {
  title: string;
  description: string;
}

export interface HomeLoanBank {
  id: string;
  name: string;
  logoUrl: string | null;
}

export const MOCK_CITIES = ["Mumbai", "Pune", "Bengaluru", "Delhi NCR", "Hyderabad"];

export const HOME_LOAN_STEPS: HomeLoanStep[] = [
  {
    title: "Share Your Requirements",
    description: "Tell us about your property and loan needs",
  },
  {
    title: "Compare Loan Offers",
    description: "Get matched with the best bank offers and interest rates",
  },
  {
    title: "Submit Your Documents",
    description: "Our advisor helps you complete the paperwork",
  },
  {
    title: "Get Loan Sanctioned",
    description: "Receive approval and move into your dream home",
  },
];

export const MOCK_BANKS: HomeLoanBank[] = [
  { id: "1", name: "HDFC Bank", logoUrl: null },
  { id: "2", name: "ICICI Bank", logoUrl: null },
  { id: "3", name: "State Bank of India", logoUrl: null },
  { id: "4", name: "Axis Bank", logoUrl: null },
  { id: "5", name: "Kotak Mahindra", logoUrl: null },
];

export const MOCK_FAQS: HomeLoanFaqItem[] = [
  {
    question: "Q: What documents are needed for a home loan?",
    answer:
      "You need identity proof, address proof, income documents such as salary slips or IT returns, bank statements, and the property documents.",
  },
  {
    question: "Q: How much home loan can I get?",
    answer:
      "Most banks fund up to 80% to 90% of the property value. The final amount depends on your income, credit score, and existing loans.",
  },
  {
    question: "Q: How long does home loan approval take?",
    answer:
      "With complete documents, most banks give in-principle approval in 3 to 7 working days. Final disbursal follows after property verification.",
  },
  {
    question: "Q: Can I prepay my home loan early?",
    answer:
      "Yes. Most floating rate home loans allow part-prepayment or full prepayment with no extra charges.",
  },
  {
    question: "Q: Is a home loan available for under-construction property?",
    answer:
      "Yes. Banks release the loan amount in stages based on the construction progress of the project.",
  },
  {
    question: "Q: What is the difference between fixed and floating interest rate?",
    answer:
      "A fixed rate stays the same for a set period. A floating rate changes with the bank's benchmark rate.",
  },
  {
    question: "Q: Does my credit score affect the home loan interest rate?",
    answer:
      "Yes. A higher credit score helps you get a lower interest rate and faster approval from most banks.",
  },
  {
    question: "Q: Can I add a co-applicant to my home loan?",
    answer:
      "Yes. Adding a co-applicant, such as a spouse or parent, can increase your loan eligibility and improve the rate offered.",
  },
  {
    question: "Q: What is the maximum home loan tenure?",
    answer:
      "Most banks offer home loans for up to 30 years. The tenure depends on your age and repayment capacity.",
  },
  {
    question: "Q: How does Zvisory help with my home loan?",
    answer:
      "Zvisory compares offers from multiple banks, explains the terms, and helps you with documents from application to disbursal.",
  },
];
