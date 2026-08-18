import { GovScheme } from '../types';

export const RASAYANI_LOCALITIES = [
  'All Rasayani Zones',
  'Mohopada (Main Market & Town)',
  'HOC Colony & Township (Rasayani)',
  'Wasambe & Ambivli Rural Zone',
  'Pillai HOC College & Campus Area',
  'Karade & Rees Residential Zone',
  'Patalganga MIDC Residential Area',
  'Apta & Savroli Sector',
  'Khalapur Taluka Administrative Hub'
];

export const POPULAR_SCHEMES: GovScheme[] = [
  {
    id: 'ladki-bahin-maharashtra',
    name: 'Mukhyamantri Majhi Ladki Bahin Yojana',
    nameRegional: 'मुख्यमंत्री माझी लाडकी बहीण योजना (महाराष्ट्र / रसायनी)',
    category: 'Women & Child',
    sponsor: 'State Government',
    targetStates: ['Maharashtra'],
    description: 'Maharashtra government landmark welfare scheme empowering women by providing financial independence and improved health and nutritional status through a monthly cash assistance of ₹1,500.',
    benefitsSummary: 'Direct cash allowance of ₹1,500 every month (₹18,000/year) credited directly to the woman’s Aadhaar-seeded bank account.',
    benefitAmount: '₹1,500/month',
    eligibilitySummary: 'Women residents of Rasayani / Maharashtra aged 21 to 65 years. Family annual income must be below ₹2.5 Lakhs (or family holding Yellow/Orange Ration Card). Woman or family member must not be regular government employee or taxpayer.',
    minAge: 21,
    maxAge: 65,
    targetOccupations: ['Homemaker / Housewife', 'Self-Employed (Agri)', 'Daily Wage / Laborer', 'Student', 'Unemployed'],
    maxIncome: 250000,
    requiredDocuments: [
      'Aadhaar Card of the woman applicant',
      'Maharashtra Domicile Certificate OR 15-year old Ration Card / Voter ID / School Leaving Certificate (Rasayani / Raigad)',
      'Income Certificate (< ₹2.5 Lakh) OR Yellow / Orange Ration Card',
      'Bank Account Passbook (Aadhaar seeded with active NPCI mapping at Rasayani / Mohopada branch)',
      'Undertaking / Hamipatra (Self-declaration form)'
    ],
    officialPortalUrl: 'https://ladakibahin.maharashtra.gov.in',
    processingDays: 10,
    steps: [
      {
        stepNumber: 1,
        title: 'Online / Anganwadi Registration in Rasayani',
        description: 'Register online at ladkibahin.maharashtra.gov.in or visit local Mohopada Anganwadi / Aaple Sarkar Kendra Rasayani.',
        expectedDays: 1
      },
      {
        stepNumber: 2,
        title: 'Aadhaar Authentication & Bank Seeding Check',
        description: 'Enter Aadhaar number and verify OTP. Ensure bank account is active and seeded with NPCI for DBT.',
        expectedDays: 1
      },
      {
        stepNumber: 3,
        title: 'Upload Domicile, Ration Card & Hamipatra',
        description: 'Upload required scanned documents and live selfie photo.',
        expectedDays: 2
      },
      {
        stepNumber: 4,
        title: 'Scrutiny by Khalapur Taluka / Ward Committee',
        description: 'Committee verifies income criteria, age proof, and deduplication against other state schemes.',
        expectedDays: 5
      },
      {
        stepNumber: 5,
        title: 'Sanction Approval & Monthly DBT Credit',
        description: 'Upon approval, benefit of ₹1,500 is directly credited each month.',
        expectedDays: 2
      }
    ],
    tags: ['Maharashtra', 'Rasayani', 'Women', 'Cash Support', 'Ladki Bahin', 'Direct Benefit Transfer']
  },
  {
    id: 'mjpjay-maharashtra',
    name: 'Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY Maharashtra)',
    nameRegional: 'महात्मा ज्योतिराव फुले जन आरोग्य योजना (महाराष्ट्र)',
    category: 'Healthcare',
    sponsor: 'State Government',
    targetStates: ['Maharashtra'],
    description: 'Maharashtra universal state health insurance cover providing cashless treatment up to ₹5 Lakh per family per year across government and empanelled network hospitals in Raigad and MMR.',
    benefitsSummary: 'Cashless medical and surgical care up to ₹5,00,000 covering 1,356 medical procedures and critical surgeries.',
    benefitAmount: '₹5,00,000 Cashless Cover',
    eligibilitySummary: 'All domicile families in Maharashtra holding valid Ration Card (Yellow, Orange, or White) or Ayushman Bharat ABHA card.',
    minAge: 0,
    maxAge: 100,
    targetOccupations: ['Daily Wage / Laborer', 'Farmer / Kisan', 'Unemployed', 'Homemaker / Housewife', 'Senior Citizen / Retired', 'Any'],
    maxIncome: 800000,
    requiredDocuments: [
      'Ration Card (Yellow / Orange / White) issued by Food & Civil Supplies Dept, Maharashtra',
      'Aadhaar Card of all patient family members',
      'Doctor prescription / diagnosis report from HOCL Hospital or PHC'
    ],
    officialPortalUrl: 'https://www.jeevandayee.gov.in',
    processingDays: 1,
    steps: [
      {
        stepNumber: 1,
        title: 'Visit Empanelled Hospital in Rasayani / Panvel',
        description: 'Approach Arogyamitra help desk at HOCL Hospital Rasayani, MGM Hospital Panvel, or Sub-District Hospital.',
        expectedDays: 1
      },
      {
        stepNumber: 2,
        title: 'Ration Card & Aadhaar Biometric e-KYC',
        description: 'Arogyamitra validates ration card eligibility and generates pre-authorization request.',
        expectedDays: 1
      },
      {
        stepNumber: 3,
        title: 'Cashless Admission & Treatment',
        description: 'Undergo treatment, medicine, and surgeries completely cashless without out-of-pocket payment.',
        expectedDays: 1
      }
    ],
    tags: ['Maharashtra', 'Rasayani', 'Healthcare', 'MJPJAY', 'Cashless Hospital', 'Surgery']
  },
  {
    id: 'sanjay-gandhi-niradhar',
    name: 'Sanjay Gandhi Niradhar Anudan Yojana (Maharashtra)',
    nameRegional: 'संजय गांधी निराधार अनुदान योजना (महाराष्ट्र)',
    category: 'Pension & Social Security',
    sponsor: 'State Government',
    targetStates: ['Maharashtra'],
    description: 'Maharashtra state pension assistance providing ₹1,500 per month financial aid to destitute persons, elderly, disabled, widows, and deserted women residing in Maharashtra.',
    benefitsSummary: 'Monthly financial assistance of ₹1,500 deposited directly into savings bank account.',
    benefitAmount: '₹1,500/month Pension',
    eligibilitySummary: 'Destitute citizens aged 65+, widows, divyang (40%+ disability), persons suffering from severe illness, with family income below ₹50,000/year and residing in Maharashtra for 15+ years.',
    minAge: 18,
    maxAge: 100,
    targetOccupations: ['Senior Citizen / Retired', 'Unemployed / Job Seeker', 'Homemaker / Housewife', 'Daily Wage / Laborer'],
    maxIncome: 50000,
    requiredDocuments: [
      'Age Proof (School Leaving / Birth Certificate / Medical Officer certificate)',
      '15 Years Maharashtra Domicile / Residence Proof in Rasayani / Khalapur',
      'Income Certificate (under ₹50,000/yr) issued by Tehsildar Khalapur',
      'Disability Certificate from Civil Surgeon (if applicable)',
      'Bank Account Passbook (Aadhaar Seeded)'
    ],
    officialPortalUrl: 'https://aaplesarkar.mahaonline.gov.in',
    processingDays: 30,
    steps: [
      {
        stepNumber: 1,
        title: 'Apply via Aaple Sarkar Portal or Khalapur Tehsil',
        description: 'Submit application online at aaplesarkar.mahaonline.gov.in or visit Setu Kendra / Aaple Sarkar Kendra Mohopada.',
        expectedDays: 2
      },
      {
        stepNumber: 2,
        title: 'Talathi & Circle Officer Inquiry',
        description: 'Local Talathi of Mohopada / Wasambe verifies physical economic condition and residency proof.',
        expectedDays: 10
      },
      {
        stepNumber: 3,
        title: 'Sanjay Gandhi Committee Sanction at Khalapur',
        description: 'Taluka committee headed by MLA / Tehsildar sanctions monthly pension disbursal.',
        expectedDays: 15
      },
      {
        stepNumber: 4,
        title: 'Monthly DBT Disbursal',
        description: 'Pension of ₹1,500 credited each month through PFMS into bank account.',
        expectedDays: 3
      }
    ],
    tags: ['Maharashtra', 'Pension', 'Widow Pension', 'Divyang', 'Old Age', 'Aaple Sarkar', 'Rasayani']
  },
  {
    id: 'pm-kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    nameRegional: 'पीएम किसान सन्मान निधी योजना (महाराष्ट्र नमो शेतकरी महासन्मान)',
    category: 'Agriculture',
    sponsor: 'Central & State Government',
    targetStates: ['Maharashtra', 'All India'],
    description: 'Income support scheme providing ₹6,000 Central + ₹6,000 Maharashtra Namo Shetkari Mahasanman (Total ₹12,000/yr) directly to farmer bank accounts in Rasayani and across Maharashtra.',
    benefitsSummary: '₹12,000 / year total (₹6,000 Central PM-KISAN + ₹6,000 Maharashtra Namo Shetkari) via Direct Benefit Transfer in quarterly tranches.',
    benefitAmount: '₹12,000/year (Central + State)',
    eligibilitySummary: 'All small & marginal landholder farmer families owning agricultural land in Raigad / Maharashtra. Excludes institutional landholders, government employees, and income tax payers.',
    minAge: 18,
    maxAge: 75,
    targetOccupations: ['Farmer / Kisan', 'Agricultural Worker', 'Self-Employed (Agri)'],
    maxIncome: 250000,
    requiredDocuments: [
      'Aadhaar Card linked with active mobile number',
      'Land Ownership Proof (Maharashtra 7/12 Extract & 8A / Ferfar from Talathi Mohopada)',
      'Bank Account Passbook (Aadhaar Seeded / NPCI linked)',
      'Passport size photograph',
      'Maharashtra Domicile Proof'
    ],
    officialPortalUrl: 'https://pmkisan.gov.in',
    processingDays: 14,
    steps: [
      {
        stepNumber: 1,
        title: 'Registration & Portal Login',
        description: 'Visit pmkisan.gov.in or visit Aaple Sarkar Seva Kendra Mohopada with Aadhaar & 7/12 land extract.',
        expectedDays: 1
      },
      {
        stepNumber: 2,
        title: 'Form Details & Land Records Entry',
        description: 'Select Maharashtra -> Raigad -> Khalapur -> Mohopada/Wasambe. Enter Survey & 7/12 Khata number.',
        expectedDays: 2
      },
      {
        stepNumber: 3,
        title: 'Documents Upload & Biometric e-KYC',
        description: 'Upload 7/12 extract and complete OTP or biometric e-KYC.',
        expectedDays: 2
      },
      {
        stepNumber: 4,
        title: 'Talathi & Agriculture Officer Verification',
        description: 'Talathi of Mohopada and Khalapur Taluka Agri Officer verify land records online.',
        expectedDays: 7
      },
      {
        stepNumber: 5,
        title: 'PFMS Approval & DBT Disbursal',
        description: 'Combined Central PM-KISAN + Maharashtra Namo Shetkari amount credited to bank account.',
        expectedDays: 2
      }
    ],
    tags: ['Farmer', 'Agriculture', 'Kisan', 'Namo Shetkari', 'DBT', 'Maharashtra', 'Rasayani']
  },
  {
    id: 'pm-jay-ayushman',
    name: 'Ayushman Bharat (PM-JAY / AB-PMJAY)',
    nameRegional: 'आयुष्मान भारत - प्रधानमंत्री जन आरोग्य योजना',
    category: 'Healthcare',
    sponsor: 'Central Government',
    targetStates: ['Maharashtra', 'All India'],
    description: 'World’s largest health assurance scheme providing a health cover of ₹5,00,000 per family per year for secondary and tertiary care hospitalization to over 55 crore vulnerable beneficiaries and all senior citizens aged 70+.',
    benefitsSummary: 'Cashless and paperless in-patient hospitalization cover up to ₹5,00,000 per year per family across 28,000+ empanelled hospitals.',
    benefitAmount: '₹5,00,000 Health Cover',
    eligibilitySummary: 'Families listed in SECC 2011 database, Ration card holders in low income categories, and all senior citizens aged 70+ (Ayushman Vay Vandana Card) regardless of income.',
    minAge: 0,
    maxAge: 100,
    targetOccupations: ['Daily Wage / Laborer', 'Unemployed', 'Farmer / Kisan', 'Senior Citizen / Retired', 'Domestic Worker', 'Driver / Transport Worker', 'Artisan / Craftsperson', 'Any'],
    maxIncome: 300000,
    requiredDocuments: [
      'Aadhaar Card of all family members',
      'Ration Card (BPL / AAY / PHH / State Food Security Card)',
      'Mobile Number (for OTP verification)',
      'Age proof for senior citizens 70+ (Aadhaar)'
    ],
    officialPortalUrl: 'https://beneficiary.nha.gov.in',
    processingDays: 3,
    steps: [
      {
        stepNumber: 1,
        title: 'Check Eligibility & Beneficiary Portal Login',
        description: 'Open beneficiary.nha.gov.in or visit CSC Mohopada (Rasayani) with Aadhaar.',
        expectedDays: 1
      },
      {
        stepNumber: 2,
        title: 'Family Search & e-KYC Selection',
        description: 'Search using Ration Card number, Aadhaar number, or PMJAY ID to display family members.',
        expectedDays: 1
      },
      {
        stepNumber: 3,
        title: 'Instant Face / Aadhaar OTP e-KYC',
        description: 'Capture real-time photograph and verify Aadhaar OTP or biometric scan at nearest CSC/Arogya Mitra desk.',
        expectedDays: 1
      },
      {
        stepNumber: 4,
        title: 'Verification & Ayushman PVC Card Generation',
        description: 'Health authority system auto-matches details and generates a digital Ayushman Card with unique ABHA number.',
        expectedDays: 1
      }
    ],
    tags: ['Health', 'Hospital', 'Medical', 'Insurance', 'Senior Citizen', 'Free Treatment']
  },
  {
    id: 'pm-awas-yojana',
    name: 'PM Awas Yojana Gramin & Urban (PMAY / Ramai Awas Maharashtra)',
    nameRegional: 'प्रधानमंत्री आवास योजना / रमाई आवास योजना (महाराष्ट्र)',
    category: 'Housing',
    sponsor: 'Central & State Government',
    targetStates: ['Maharashtra', 'All India'],
    description: 'Housing financial assistance providing ₹1,30,000+ direct financial grants to build permanent pucca houses for eligible families in Rasayani rural villages (Wasambe, Ambivli, Karade, Apta) and peri-urban areas.',
    benefitsSummary: 'Direct financial grant of ₹1,30,000 to ₹2,50,000 + ₹12,000 for toilet construction under Swachh Bharat Mission.',
    benefitAmount: 'Up to ₹2,50,000 Assistance',
    eligibilitySummary: 'Families with no pucca house anywhere in India. EWS income (< ₹3 Lakh/yr) residing in Rasayani / Raigad district.',
    minAge: 21,
    maxAge: 70,
    targetOccupations: ['Daily Wage / Laborer', 'Farmer / Kisan', 'Unemployed', 'Self-Employed (Agri)', 'Artisan / Craftsperson'],
    maxIncome: 300000,
    requiredDocuments: [
      'Aadhaar Card & Voter ID of applicant & spouse',
      'Affidavit / Self-declaration of not owning any pucca house',
      'Income Certificate issued by Tehsildar Khalapur',
      'Bank Account Passbook (DBT linked)',
      'Gram Panchayat Land 8A / Property extract in Rasayani area'
    ],
    officialPortalUrl: 'https://pmaymis.gov.in',
    processingDays: 30,
    steps: [
      {
        stepNumber: 1,
        title: 'Gram Panchayat Listing in Rasayani / Mohopada',
        description: 'Register via Gram Sevak / Panchayat Secretary at Mohopada/Wasambe Panchayat under PMAY-G survey.',
        expectedDays: 5
      },
      {
        stepNumber: 2,
        title: 'Form Submission & Document Verification',
        description: 'Submit Aadhaar, income proof, and geo-tagged photo of existing kutcha shelter.',
        expectedDays: 7
      },
      {
        stepNumber: 3,
        title: 'Field Inspection by Khalapur BDO Officer',
        description: 'Block Development Officer (BDO) Khalapur team conducts physical geo-tagging.',
        expectedDays: 10
      },
      {
        stepNumber: 4,
        title: 'Sanction Order & Milestone DBT Releases',
        description: 'Fund installments credited directly into bank account as foundation, lintel, and roof are constructed.',
        expectedDays: 8
      }
    ],
    tags: ['Housing', 'Home Loan', 'Pucca House', 'Shelter', 'Maharashtra', 'PMAY']
  },
  {
    id: 'swadhar-yojana-maharashtra',
    name: 'Dr. Babasaheb Ambedkar Swadhar Yojana (Maharashtra)',
    nameRegional: 'डॉ. बाबासाहेब आंबेडकर स्वाधार योजना (महाराष्ट्र)',
    category: 'Education & Scholarships',
    sponsor: 'State Government',
    targetStates: ['Maharashtra'],
    description: 'Maharashtra social justice scholarship providing financial grant of up to ₹60,000 per year for food, lodging, and living expenses to SC/Navbouddha students pursuing higher education.',
    benefitsSummary: 'Direct financial assistance up to ₹60,000 per year directly credited to student bank account for boarding and study materials.',
    benefitAmount: '₹60,000/year Allowance',
    eligibilitySummary: 'SC / Navbouddha students admitted to higher education institutes (like Pillai HOC Rasayani, Mumbai University) who did not get government hostel seats. Family annual income under ₹2.5 Lakhs.',
    minAge: 16,
    maxAge: 30,
    targetOccupations: ['Student'],
    maxIncome: 250000,
    requiredDocuments: [
      'Aadhaar Card of student',
      'Caste Certificate & Caste Validity Certificate issued by competent authority',
      'Income Certificate (< ₹2.5 Lakh) from Tehsildar',
      'College Admission Fee Receipt & Student ID (e.g. Pillai HOC College / Panvel College)',
      'Bank Account Passbook with IFSC and Aadhaar seeding',
      'Hostel Non-allotment Certificate / Rent Agreement in Rasayani / Panvel'
    ],
    officialPortalUrl: 'https://sjsa.maharashtra.gov.in',
    processingDays: 20,
    steps: [
      {
        stepNumber: 1,
        title: 'Online Application on MahaDBT / Social Justice Portal',
        description: 'Fill Swadhar application online on mahadbt.maharashtra.gov.in or visit Aaple Sarkar Kendra Mohopada.',
        expectedDays: 2
      },
      {
        stepNumber: 2,
        title: 'College Principal Verification',
        description: 'Institute nodal officer verifies college enrollment and attendance records.',
        expectedDays: 5
      },
      {
        stepNumber: 3,
        title: 'District Social Welfare Officer Approval (Raigad / Alibag)',
        description: 'Social welfare department validates documents and sanctions allowance.',
        expectedDays: 10
      },
      {
        stepNumber: 4,
        title: 'Direct DBT Bank Transfer',
        description: 'Living and boarding stipend credited directly in 2 installments into student account.',
        expectedDays: 3
      }
    ],
    tags: ['Scholarship', 'Education', 'Swadhar', 'College', 'Student', 'Hostel', 'Maharashtra', 'Pillai HOC']
  },
  {
    id: 'ration-card-nfsa',
    name: 'National Food Security Act (NFSA) / MahaFood Ration Card',
    nameRegional: 'महाराष्ट्र अन्न व नागरी पुरवठा रेशन कार्ड (रसायनी / खालापूर)',
    category: 'Healthcare',
    sponsor: 'Central & State Government',
    targetStates: ['Maharashtra', 'All India'],
    description: 'Free monthly subsidized food grains (rice, wheat, coarse grains) for priority households and Antyodaya families in Rasayani, distributed through local Fair Price Shops in Mohopada and HOC Colony.',
    benefitsSummary: 'Free 5 kg food grains per person per month (PHH) and 35 kg per family (AAY) under PMGKAY through e-PoS biometric shops in Rasayani.',
    benefitAmount: 'Free Food Grains (5kg - 35kg)',
    eligibilitySummary: 'Families categorized under BPL / Priority Household in Khalapur Taluka / Rasayani area.',
    minAge: 18,
    maxAge: 90,
    targetOccupations: ['Daily Wage / Laborer', 'Farmer / Kisan', 'Unemployed', 'Domestic Worker', 'Artisan / Craftsperson'],
    maxIncome: 150000,
    requiredDocuments: [
      'Aadhaar Cards of all family members',
      'Income Certificate issued by Tehsildar Khalapur',
      'Proof of Residence in Rasayani (MSEB Electricity bill / Gas connection book)',
      'Passport size photographs of senior female head of household'
    ],
    officialPortalUrl: 'https://rcms.mahafood.gov.in',
    processingDays: 15,
    steps: [
      {
        stepNumber: 1,
        title: 'Apply via MahaFood Portal or CSC Mohopada',
        description: 'Visit rcms.mahafood.gov.in or Setu Kendra / Aaple Sarkar Kendra Mohopada with family Aadhaar cards.',
        expectedDays: 1
      },
      {
        stepNumber: 2,
        title: 'Family Members & Head of Household Linking',
        description: 'Add family member names with Aadhaar numbers and specify senior woman as Head of Family.',
        expectedDays: 2
      },
      {
        stepNumber: 3,
        title: 'Ration Supply Inspector Verification (Khalapur)',
        description: 'Supply Inspector of Khalapur Taluka conducts verification and approves inclusion.',
        expectedDays: 7
      },
      {
        stepNumber: 4,
        title: 'Ration Card Allotment & Fair Price Shop Tagging',
        description: 'Ration card allocated to local Ration Shop in Mohopada / HOC Colony for monthly biometric collection.',
        expectedDays: 5
      }
    ],
    tags: ['Ration Card', 'MahaFood', 'Mohopada', 'Rasayani', 'Food Security', 'Free Grain', 'PDS']
  },
  {
    id: 'pm-svanidhi',
    name: 'PM SVANidhi (Micro-Credit for Small Vendors in Rasayani)',
    nameRegional: 'पीएम स्वनिधी योजना (फेरीवाले व लहान विक्रेते)',
    category: 'Business & Loans',
    sponsor: 'Central Government',
    targetStates: ['Maharashtra', 'All India'],
    description: 'Collateral-free working capital loan up to ₹50,000 with 7% interest subsidy for street vendors and small market traders operating in Mohopada Market, Rasayani, and surrounding sectors.',
    benefitsSummary: 'Collateral-free working capital loans of ₹10,000 (1st tranche), ₹20,000 (2nd tranche), and ₹50,000 (3rd tranche) with cashback incentives.',
    benefitAmount: 'Up to ₹50,000 Loan + 7% Subsidy',
    eligibilitySummary: 'Street vendors and small shopkeepers vending in Rasayani / Mohopada / Khalapur area.',
    minAge: 18,
    maxAge: 65,
    targetOccupations: ['Daily Wage / Laborer', 'Artisan / Craftsperson', 'Self-Employed (Agri)', 'Shopkeeper / Vendor', 'Street Vendor'],
    maxIncome: 300000,
    requiredDocuments: [
      'Aadhaar Card linked with active mobile number',
      'Gram Panchayat / Town Vending Recommendation from Mohopada Panchayat',
      'Bank Account Passbook (SBI / BoB / Bank of Maharashtra Rasayani branch)'
    ],
    officialPortalUrl: 'https://pmsvanidhi.mohua.gov.in',
    processingDays: 7,
    steps: [
      {
        stepNumber: 1,
        title: 'Apply Online or at Aaple Sarkar Kendra Mohopada',
        description: 'Submit mobile number and Aadhaar on pmsvanidhi.mohua.gov.in.',
        expectedDays: 1
      },
      {
        stepNumber: 2,
        title: 'Select Bank Branch (Rasayani / Mohopada)',
        description: 'Choose Bank of Maharashtra, SBI, or Raigad DCC Bank branch in Rasayani.',
        expectedDays: 1
      },
      {
        stepNumber: 3,
        title: 'Bank Verification & Approval',
        description: 'Bank manager approves loan without collateral requirement.',
        expectedDays: 3
      },
      {
        stepNumber: 4,
        title: 'Direct Account Credit',
        description: 'Working capital funds disbursed directly to savings account.',
        expectedDays: 2
      }
    ],
    tags: ['Street Vendor', 'Loan', 'Business', 'Mohopada Market', 'Rasayani', 'Subsidy']
  },
  {
    id: 'pm-vishwakarma',
    name: 'PM Vishwakarma Scheme',
    nameRegional: 'पीएम विश्वकर्मा योजना (कारागीर व हस्तकला व्यवसाय)',
    category: 'Skill & Employment',
    sponsor: 'Central Government',
    targetStates: ['Maharashtra', 'All India'],
    description: 'Central sector scheme dedicated to providing end-to-end holistic support to traditional artisans and craftspeople working with hands and tools across 18 traditional trades in Rasayani and Raigad.',
    benefitsSummary: 'PM Vishwakarma Certificate & ID Card, 5-7 days basic skill training with ₹500/day stipend, ₹15,000 e-voucher for modern toolkits, and collateral-free enterprise loans up to ₹3 Lakh at 5% concessional interest.',
    benefitAmount: '₹15,000 Tool Kit + ₹3 Lakh Loan',
    eligibilitySummary: 'Artisans engaged in one of 18 trades (Carpenter, Blacksmith, Sculptor, Cobbler, Potter, Goldsmith, Weaver, Tailor, Barber, etc.) in Rasayani.',
    minAge: 18,
    maxAge: 70,
    targetOccupations: ['Artisan / Craftsperson', 'Daily Wage / Laborer', 'Self-Employed (Agri)', 'Carpenter', 'Tailor', 'Barber', 'Blacksmith', 'Potter'],
    maxIncome: 350000,
    requiredDocuments: [
      'Aadhaar Card and active mobile number',
      'Bank Account Passbook / Statement',
      'Ration Card / Family details',
      'Proof of engagement in traditional craft / trade'
    ],
    officialPortalUrl: 'https://pmvishwakarma.gov.in',
    processingDays: 15,
    steps: [
      {
        stepNumber: 1,
        title: 'Biometric Registration at Aaple Sarkar Kendra Mohopada',
        description: 'Artisan visits CSC / Aaple Sarkar Kendra Mohopada with Aadhaar and registers biometrics free of cost.',
        expectedDays: 1
      },
      {
        stepNumber: 2,
        title: 'Gram Panchayat Mohopada Verification',
        description: 'Gram Sevak / Sarpanch verifies trade engagement.',
        expectedDays: 5
      },
      {
        stepNumber: 3,
        title: 'District Implementation Committee (Raigad) Approval',
        description: 'District Collector led committee approves certificate.',
        expectedDays: 5
      },
      {
        stepNumber: 4,
        title: 'Skill Training & Toolkit E-Voucher Issuance',
        description: 'Training with ₹500/day stipend followed by ₹15,000 toolkit voucher via e-RUPI.',
        expectedDays: 4
      }
    ],
    tags: ['Artisan', 'Craftsperson', 'Carpentry', 'Tailoring', 'Skill Training', 'Tool Kit', 'Low Interest Loan']
  }
];

export const SCHEME_CATEGORIES = [
  'All',
  'Agriculture',
  'Education & Scholarships',
  'Healthcare',
  'Housing',
  'Pension & Social Security',
  'Women & Child',
  'Skill & Employment',
  'Business & Loans'
] as const;

export const INDIAN_STATES = [
  'Maharashtra (Rasayani Jurisdiction)',
  'All India / Central'
];

export const OCCUPATIONS = [
  'Farmer / Kisan',
  'Student',
  'Daily Wage / Laborer',
  'Self-Employed (Small Business / Shop)',
  'Artisan / Craftsperson',
  'Homemaker / Housewife',
  'Senior Citizen / Retired',
  'Salaried (Private / Contract / MIDC)',
  'Driver / Transport Worker',
  'Domestic Worker',
  'Unemployed / Job Seeker'
];
