# API Integration Guide

This app integrates 4 powerful APIs to enhance the job search experience:

## 1. 🤖 Gemini AI Assistant (Google)
**Purpose**: AI-powered career assistant for resume help, interview prep, and job matching

**Setup**:
1. Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add to `src/services/geminiService.ts`:
```typescript
const GEMINI_API_KEY = 'YOUR_GEMINI_API_KEY_HERE';
```

**Features**:
- Resume review and suggestions
- Interview preparation tips
- Career path guidance
- Personalized job recommendations

**Cost**: Free tier available (60 requests/minute)

---

## 2. 🔗 LinkedIn Profile Parser
**Purpose**: Import professional data from LinkedIn profiles

**Recommended API**: [ProxyCurl](https://nubela.co/proxycurl/)
- **Alternative**: RapidAPI LinkedIn Scraper

**Setup**:
1. Sign up at https://nubela.co/proxycurl/
2. Get your API key
3. Update `src/services/externalAPIs.ts`:
```typescript
const PROXYCURL_API_KEY = 'YOUR_API_KEY';
```

**Features**:
- Extract work experience
- Import skills and education
- Auto-fill profile data

**Cost**: Free tier: 100 credits, then $0.01/profile

---

## 3. 📄 Resume/CV Parser
**Purpose**: Extract structured data from PDF/Word resumes

**Recommended API**: [Affinda Resume Parser](https://www.affinda.com/)
- **Alternative**: Sovren, HireAbility

**Setup**:
1. Sign up at https://www.affinda.com/
2. Get API credentials
3. Update `src/services/externalAPIs.ts`:
```typescript
const AFFINDA_API_KEY = 'YOUR_API_KEY';
```

**Features**:
- Parse PDF/Word documents
- Extract contact info, skills, experience
- Auto-populate application forms

**Cost**: Free tier: 100 documents/month, then $0.10/document

---

## 4. 💡 Skill Recommendations
**Purpose**: Suggest in-demand skills based on user profile and job market

**Recommended API**: [Emsi Skills API](https://skills.emsidata.com/)
- **Alternative**: LinkedIn Skills API (requires partnership)

**Setup**:
1. Sign up at https://www.economicmodeling.com/emsi-open-skills-api/
2. Get API credentials
3. Update `src/services/externalAPIs.ts`:
```typescript
const EMSI_API_KEY = 'YOUR_API_KEY';
```

**Features**:
- Personalized skill recommendations
- Job market trend analysis
- Learning resource suggestions
- Salary insights

**Cost**: Contact for pricing (typically $500+/month for commercial use)

---

## Implementation Status

| API | Status | Mock Data Available | Ready for Production |
|-----|--------|---------------------|---------------------|
| Gemini AI | ✅ Implemented | N/A | ⚠️ Add API Key |
| LinkedIn Parser | 🟡 Mock | ✅ Yes | ❌ Need API Key |
| Resume Parser | 🟡 Mock | ✅ Yes | ❌ Need API Key |
| Skill Recommender | 🟡 Mock | ✅ Yes | ❌ Need API Key |

---

## Alternative Free Options

### For Testing/Development:

1. **Gemini AI**: Use Google's free tier (recommended)
2. **LinkedIn Parser**: Manual input or use OpenAI to extract from text
3. **Resume Parser**: Use Tesseract OCR + GPT for free parsing
4. **Skills**: Use public datasets from O*NET or similar

### Budget-Friendly Stack:
- **Total cost**: ~$50-100/month for moderate usage
- **Gemini AI**: Free (60 req/min)
- **ProxyCurl**: $49/month (1000 profiles)
- **Affinda**: $29/month (500 documents)
- **Skills**: Build custom with public data (free)

---

## Security Best Practices

⚠️ **IMPORTANT**: Never commit API keys to GitHub!

1. Create `.env` file:
```bash
GEMINI_API_KEY=your_key_here
PROXYCURL_API_KEY=your_key_here
AFFINDA_API_KEY=your_key_here
EMSI_API_KEY=your_key_here
```

2. Add to `.gitignore`:
```
.env
.env.local
```

3. Use `react-native-dotenv` or `expo-constants` to load env vars

---

## Testing

All APIs have mock implementations that return realistic data. You can develop and test the app fully without API keys. When ready for production, simply uncomment the real API calls in:

- `src/services/geminiService.ts`
- `src/services/externalAPIs.ts`

---

## Support

For issues with specific APIs:
- **Gemini**: [Google AI Studio Support](https://ai.google.dev/docs)
- **ProxyCurl**: support@nubela.co
- **Affinda**: support@affinda.com
- **Emsi**: support@economicmodeling.com
