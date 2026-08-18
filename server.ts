import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Google GenAI client
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    geminiConfigured: !!apiKey,
  });
});

/**
 * 1. AI Government Assistant (Multi-turn Chat & Multi-language: Hindi, English, Marathi)
 */
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { messages, language = 'English', locationContext } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const systemInstruction = `You are CivicAssist AI, an expert, empathetic, and authoritative citizen advisor dedicated specifically to residents of **Rasayani Township & Residential District, Khalapur Taluka, Raigad District, Maharashtra (PIN: 410207)** and surrounding areas (Mohopada, HOC Colony, Wasambe, Ambivli, Karade, Apta, Rees, Patalganga).

Location & Jurisdiction Mandate:
- Primary Resident Jurisdiction: Rasayani, Khalapur Taluka, Raigad District, Maharashtra (PIN 410207).
- Emphasize Maharashtra State schemes (Mukhyamantri Majhi Ladki Bahin Yojana, MJPJAY, Sanjay Gandhi Niradhar, Namo Shetkari Mahasanman, Dr. Ambedkar Swadhar, MahaDBT, Aaple Sarkar) and Central welfare schemes applicable to Maharashtra residents.
- For local offline administrative visits, reference authentic Rasayani offices: Aaple Sarkar Seva Kendra Mohopada, Gram Panchayat Mohopada/Wasambe, Talathi Office Mohopada, Khalapur Tehsil Office, HOCL Hospital Rasayani, and Mahavitaran Rasayani Sub-Division.

Language mandate:
- User selected language: "${language}" (Support Hindi हिन्दी, English, Marathi मराठी, etc.).
- When responding in Hindi or Marathi, use natural, clear, and dignified regional terminology (e.g., in Marathi: 'योजना', 'पात्रता', 'आवश्यक कागदपत्रे', 'अर्ज प्रक्रिया', 'रसायनी/मोहोपाडा कार्यालय'; in Hindi: 'योजना', 'पात्रता', 'दस्तावेज़', 'आवेदन प्रक्रिया').
- If the user types in Hinglish / Marathilsh, respond politely in clear Devnagari or respectful transliterated text as appropriate.

Structure your answers:
1. 🎯 **Direct Summary / थेट माहिती** (Rasayani & Maharashtra applicability)
2. 📋 **Eligibility & Conditions / पात्रता**
3. 📄 **Required Documents / आवश्यक कागदपत्रे** (including Maharashtra Domicile, 7/12 from Talathi Mohopada, Ration Card)
4. 🏢 **Official Portal & Local Rasayani Office / अधिकृत संकेतस्थळ व रसायनी कार्यालय**
5. ⏱️ **Processing Timeline & Days / अंदाजे लागणारे दिवस**
6. ⚠️ **Scam Warning & Tips / सावधानता**

Location context: "${locationContext || 'Rasayani, Khalapur Taluka, Raigad District, Maharashtra - 410207'}".`;

    const conversationHistory = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: conversationHistory,
      config: {
        systemInstruction,
      },
    });

    const responseText = response.text || 'I apologize, but I could not generate a response. Please try again.';
    res.json({ reply: responseText });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to process AI chat request' });
  }
});

/**
 * 2. Government Schemes Finder & Personalizer AI
 */
app.post('/api/gemini/schemes-recommendations', async (req, res) => {
  try {
    const { age, state = 'Maharashtra', occupation, income, gender, category, disabilityStatus, searchQuery, language = 'English', locality = 'Rasayani' } = req.body;

    const prompt = `Analyze this citizen profile residing in Rasayani Residential Township (Khalapur Taluka, Raigad District, Maharashtra - PIN: 410207) and recommend the most valuable Maharashtra State & Central Government welfare schemes:
- Resident Locality: ${locality || 'Rasayani (Mohopada / HOC Colony / Wasambe / Ambivli / Karade)'}
- State / Jurisdiction: Maharashtra (Raigad District)
- Age: ${age || 'Not specified'} years
- Occupation / Profession: ${occupation || 'General citizen'}
- Annual Family Income: ₹${income !== undefined ? income : 'Not specified'}
- Gender: ${gender || 'All'}
- Social Category: ${category || 'General'}
- Disability Status (Divyangjan): ${disabilityStatus ? 'Yes' : 'No'}
- Specific Interest / Query: ${searchQuery || 'General citizen welfare in Rasayani'}
- Output Language: ${language}

Prioritize schemes active for Maharashtra / Rasayani citizens:
1. Maharashtra Landmark Schemes: Mukhyamantri Majhi Ladki Bahin Yojana, MJPJAY Health Insurance, Sanjay Gandhi Niradhar, Namo Shetkari Mahasanman (₹6,000 state add-on), Dr. Ambedkar Swadhar Yojana, MahaDBT Farmer Machinery, PMAY Gramin Raigad.
2. Central Schemes: PM-KISAN, Ayushman Bharat AB-PMJAY, PM Awas Yojana, PM SVANidhi, PM Vishwakarma, APY.

Provide for each scheme:
- Scheme Name (with Marathi & English names)
- Sponsoring Body (Maharashtra State Government / Central Government)
- Financial / Service Benefit Amount
- Key Eligibility conditions matched
- Expected processing time in days
- Official website link (.gov.in / .nic.in / maharashtra.gov.in)
- Local Rasayani office for assistance (Aaple Sarkar Kendra Mohopada, Khalapur Tehsil, Gram Panchayat Mohopada/Wasambe)`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are an expert on Maharashtra & Indian government welfare schemes specifically serving residents of Rasayani, Raigad District. Provide accurate, up-to-date recommendations in ${language}.`,
      },
    });

    res.json({ recommendationsMarkdown: response.text || '' });
  } catch (error: any) {
    console.error('Schemes Recommendation API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to get scheme recommendations' });
  }
});

/**
 * 3. AI Eligibility Checker (Categorizes into: Eligible / Possibly Eligible / Not Eligible)
 */
app.post('/api/gemini/eligibility-check', async (req, res) => {
  try {
    const { schemeName, userDetails, language = 'English' } = req.body;

    const prompt = `Evaluate citizen eligibility for government scheme: "${schemeName || 'Requested Government Benefits'}".
Citizen Profile:
- Age: ${userDetails?.age || 'N/A'}
- State: ${userDetails?.state || 'India'}
- Occupation: ${userDetails?.occupation || 'N/A'}
- Annual Household Income: ₹${userDetails?.income || 'N/A'}
- Social Category: ${userDetails?.category || 'General'}
- Gender: ${userDetails?.gender || 'N/A'}
- Landholding / Assets: ${userDetails?.landholding || 'Standard'}
- Has Ration Card: ${userDetails?.hasRationCard ? 'Yes (' + userDetails.rationCardType + ')' : 'No'}
- Income Tax Payer: ${userDetails?.isTaxPayer ? 'Yes' : 'No'}
- Government Employee in Family: ${userDetails?.hasGovEmployee ? 'Yes' : 'No'}
- Requested Language: ${language}

Return a structured JSON assessment with:
1. "status": Must be strictly one of ["Eligible", "Possibly Eligible", "Not Eligible"]
2. "confidenceScore": number between 0 and 100
3. "headlineReason": A concise 1-2 sentence verdict in ${language}
4. "criteriaBreakdown": Array of objects: [{"criteria": "Age requirement", "satisfied": true/false/"maybe", "detail": "Must be 18-40 yrs, user is 28 yrs"}]
5. "estimatedBenefits": Clear monetary or in-kind entitlement (e.g. ₹6,000/yr or ₹5 Lakh medical cover)
6. "keyDocumentsRequired": List of exact documents needed
7. "applicationPortal": Official government website
8. "estimatedProcessingDays": Expected turnaround time in days
9. "nextActionAdvice": Immediate next step for the citizen in ${language}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        systemInstruction: `You are an official government statutory eligibility officer. Strictly evaluate income thresholds, exclusion criteria (taxpayers, government employees), age brackets, and state domicile rules. Output valid JSON.`,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Eligibility API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to check eligibility' });
  }
});

/**
 * 4. Step-by-Step Application Guidance with Timeline & Days
 */
app.post('/api/gemini/application-guidance', async (req, res) => {
  try {
    const { schemeName, state = 'All India', mode = 'Online / Offline', language = 'English' } = req.body;

    const prompt = `Provide the complete step-by-step application guidance for: "${schemeName}" in "${state}".
Preferred Mode: ${mode}.
Language: ${language}.

Format response into:
1. 🏢 **Responsible Department & Official Portal** (e.g. Ministry of Agriculture / Dept of Food, URL: https://...)
2. ⏱️ **Total Estimated Days from Start to Approval** (e.g. 14 Days)
3. 💰 **Application Fees** (State whether 100% Free or CSC nominal fee like ₹30-50)
4. 🪜 **Sequential Phase-by-Phase Process**:
   - **Phase 1: Registration & Aadhaar e-KYC** (Step details, expected days: e.g. 1 Day)
   - **Phase 2: Application Form Filling** (Field inputs required, expected days: e.g. 1-2 Days)
   - **Phase 3: Document Uploads & Self-Attestation** (File formats, sizes, expected days: e.g. 1 Day)
   - **Phase 4: Field & Officer Verification** (Patwari/Talathi, BDO, Tehsildar or Bank inspection, expected days: e.g. 7 Days)
   - **Phase 5: Final Sanction & DBT Disbursal** (PFMS bank credit, expected days: e.g. 3 Days)
5. 🏬 **Offline Alternative** (Where to go if no internet: Common Service Centre / Aaple Sarkar / Tehsil / Gram Panchayat)
6. 📞 **Official Citizen Helpline & Toll-Free Number**`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are an expert citizen service navigation officer. Provide clear, chronological, and actionable application guidance in ${language}.`,
      },
    });

    res.json({ guidanceMarkdown: response.text || '' });
  } catch (error: any) {
    console.error('Application Guidance API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate guidance' });
  }
});

/**
 * 5. Document Checklist Generator
 */
app.post('/api/gemini/checklist', async (req, res) => {
  try {
    const { serviceType, state, details, language = 'English' } = req.body;
    if (!serviceType) {
      return res.status(400).json({ error: 'Service type is required' });
    }

    const prompt = `Generate an exhaustive, accurate Document Checklist for: "${serviceType}".
Location/State: "${state || 'All India'}".
Details: "${details || 'Standard applicant'}".
Language: ${language}.

Format into:
1. 🪪 **Identity & Domicile Proofs** (Aadhaar, Voter ID, Domicile certificate, Ration card)
2. 💵 **Income & Occupation Proofs** (Income Certificate from Tehsildar, 7/12 extract, Salary slip, Labor card)
3. 🏦 **Banking & DBT Requirements** (Aadhaar-seeded bank passbook, NPCI mapping check)
4. 📋 **Affidavits / Self-Declarations** (Hamipatra, non-taxpayer undertaking, photo specs)
5. 💡 **Pro-Tips to avoid rejection**`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are a document verification specialist for citizen services. Output in ${language}.`,
      },
    });

    res.json({ checklistMarkdown: response.text || '' });
  } catch (error: any) {
    console.error('Checklist API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate document checklist' });
  }
});

/**
 * 6. Fraud & Scam Alert Analyzer (SMS, WhatsApp, fake APKs, phishing URLs)
 */
app.post('/api/gemini/scam-analyzer', async (req, res) => {
  try {
    const { contentToAnalyze, language = 'English' } = req.body;
    if (!contentToAnalyze || contentToAnalyze.trim().length === 0) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const prompt = `Analyze this message, SMS, WhatsApp forward, or website link for potential government service scams, phishing, or financial fraud:
---
${contentToAnalyze}
---

Perform deep security analysis:
1. Identify known scam tropes (e.g. Fake PM Kisan ₹6000 claim, Fake Ladki Bahin APK, Electricity disconnection threat, Free smartphone lottery, Aadhaar update urgent OTP request, fake job appointments, fake loan processing fees).
2. Check any extracted domain/URL. Official government portals in India strictly end with **.gov.in** or **.nic.in**. Any link ending with .xyz, .top, .online, .apk download, bit.ly, tinyurl, or unofficial .com is highly suspicious.
3. Determine Risk Level: "High", "Medium", or "Safe".
4. Provide risk score (0 to 100).
5. Explain specific red flags in clear citizen-friendly terms in ${language}.
6. Provide legitimate official portal alternative and cybercrime helpline (1930 / cybercrime.gov.in).

Return strictly JSON format:
{
  "riskLevel": "High" | "Medium" | "Safe",
  "verdict": "Clear summary in ${language}",
  "riskScore": 85,
  "redFlagsDetected": ["Urgency tactic", "Unofficial domain .xyz instead of .gov.in", "Asks for OTP/bank PIN"],
  "safeIndicators": ["Uses official .gov.in domain"],
  "explanation": "Detailed explanation in ${language}",
  "officialDomainVerification": {
    "isOfficialGovDomain": false,
    "domainExtracted": "pm-kisan-claim.xyz",
    "legitimateDomainRecommendation": "https://pmkisan.gov.in"
  },
  "recommendedActions": ["Do NOT click the link", "Never share OTP or bank details", "Report to National Cyber Crime Portal (1930)"],
  "reportingHelpline": "National Cyber Crime Helpline: 1930 / https://cybercrime.gov.in"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        systemInstruction: `You are a specialized Cyber Fraud Prevention & Government Domain Security Analyst. Accurately detect cyber scams and safeguard citizens. Output valid JSON.`,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Scam Analyzer API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze message' });
  }
});

/**
 * 7. Nearby Government Services (CSC, Govt Hospital, Ration Office, Municipal Office, Post/Aadhaar Centre)
 * Powered by Gemini 3.7 Flash with googleMaps tool
 */
app.post('/api/gemini/maps-grounding', async (req, res) => {
  try {
    const { query, latitude, longitude, cityOrZip = 'Rasayani 410207', category, language = 'English' } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    let prompt = `Find nearby official public facilities and government service centers located in or around Rasayani, Mohopada, Khalapur Taluka, Raigad District, Maharashtra (PIN: 410207) for: ${query}.`;
    if (cityOrZip) {
      prompt += ` Locality / Pincode: ${cityOrZip}.`;
    }
    if (category) {
      prompt += ` Service Type: ${category} (e.g. Aaple Sarkar Seva Kendra / CSC Mohopada, HOCL Hospital Rasayani / PHC Wasambe, Fair Price Shop / Ration Office Mohopada, Gram Panchayat Mohopada/Wasambe / Khalapur Tehsil, Post Office Rasayani 410207).`;
    }
    prompt += ` Please list the official name, exact address in Rasayani/Raigad, landmark, operating hours, walk-in services provided, and essential documents to carry. Language: ${language}.`;

    const config: any = {
      tools: [{ googleMaps: {} }],
    };

    if (latitude && longitude && typeof latitude === 'number' && typeof longitude === 'number') {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude,
            longitude,
          },
        },
      };
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config,
    });

    const text = response.text || '';
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    // Parse extracted map places
    const places: { title: string; uri?: string; snippet?: string; address?: string }[] = [];
    if (Array.isArray(groundingChunks)) {
      for (const chunk of groundingChunks) {
        if ((chunk as any).maps) {
          const mapData = (chunk as any).maps;
          places.push({
            title: mapData.title || 'Government Service Centre',
            uri: mapData.uri || '',
            snippet: mapData.placeAnswerSources?.reviewSnippets?.[0] || '',
            address: mapData.address || '',
          });
        }
      }
    }

    res.json({
      summary: text,
      places,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata || {},
    });
  } catch (error: any) {
    console.error('Maps Grounding API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to search nearby government offices' });
  }
});

/**
 * 8. Voice Assistant Speech-Ready Query Processing
 */
app.post('/api/gemini/voice-assistant', async (req, res) => {
  try {
    const { spokenText, language = 'Hindi', locality = 'Rasayani' } = req.body;
    if (!spokenText) {
      return res.status(400).json({ error: 'Spoken text is required' });
    }

    const prompt = `User spoke: "${spokenText}".
Language: "${language}".
Citizen Locality: "${locality || 'Rasayani, Raigad, Maharashtra'}".

Provide an answer tailored specifically for audio/voice response for a resident of Rasayani, Maharashtra:
1. Keep the spoken explanation concise, warm, helpful, and natural (under 3-4 spoken sentences in ${language}).
2. Provide bulleted action points for on-screen viewing.
3. If they asked about a scheme, name the scheme, amount, eligibility, and closest Rasayani center (e.g. Aaple Sarkar Kendra Mohopada, Gram Panchayat, or Khalapur Tehsil).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are an AI Voice Assistant for Citizen Services serving Rasayani, Maharashtra. Speak clearly and concisely in ${language} (Hindi, Marathi, or English).`,
      },
    });

    res.json({ textResponse: response.text || '' });
  } catch (error: any) {
    console.error('Voice Assistant API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to process voice query' });
  }
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CivicAssist AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
