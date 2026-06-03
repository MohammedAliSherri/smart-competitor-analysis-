# AI Integration Setup Guide

## Current Status ✅
Your project is now configured to use **REAL DATA** from MongoDB and AI-generated insights!

- ✅ Backend running on http://localhost:5000 (Connected to MongoDB)
- ✅ Frontend running on http://localhost:5173
- ✅ Real competitor data from MongoDB database
- ✅ Real alerts from MongoDB database
- ⚠️ **AI Features require OpenAI API Key**

---

## What Changed

### 1. **Removed Mock Data**
Previously, `index.tsx` was serving static mock data. Now it:
- Proxies all API requests to the real backend (port 5000)
- Backend fetches data from MongoDB
- AI insights are generated in real-time using OpenAI's GPT-4

### 2. **Real Data Flow**
```
Frontend (port 5173) 
    ↓
index.tsx (proxy layer)
    ↓
Backend API (port 5000)
    ↓
MongoDB (Real Data) + OpenAI (AI Insights)
```

---

## 🔑 To Enable AI Features

### Step 1: Get OpenAI API Key
1. Go to https://platform.openai.com/
2. Sign up or log in
3. Navigate to **API Keys**: https://platform.openai.com/api-keys
4. Click **"Create new secret key"**
5. **Copy the key** (starts with `sk-...`)
   - ⚠️ Save it somewhere safe - you won't see it again!

### Step 2: Add API Key to Your Project
1. Open: `backend/.env`
2. Replace this line:
   ```
   OPENAI_API_KEY=YOUR_KEY_HERE
   ```
   With your actual key:
   ```
   OPENAI_API_KEY=sk-your-actual-key-here
   ```
3. Save the file
4. Restart the backend server

### Step 3: Restart Backend
```powershell
# Stop current backend
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# Start backend again
cd "c:\Users\Imad Cherri\Downloads\competitor-analysis-thesis\backend"
node server.js
```

---

## 🚀 Testing AI Features

1. Open http://localhost:5173 in your browser
2. Navigate to the **Dashboard**
3. Click **"Generate AI Insights"** button
4. You'll see AI-generated analysis including:
   - Strategic summary
   - Key insights about competitors
   - Risk assessment
   - Opportunities
   - Recommended actions

---

## 📊 What Data is Real

### Currently Using Real Data:
- ✅ **Competitors** - Fetched from MongoDB
- ✅ **Alerts** - Fetched from MongoDB
- ✅ **Dashboard Stats** - Calculated from real data
- ✅ **Analytics Trends** - Based on real competitor metrics

### AI-Generated (when API key is added):
- 🤖 **AI Insights** - Real-time analysis by GPT-4
- 🤖 **Risk Assessment** - AI-powered predictions
- 🤖 **Strategic Recommendations** - Actionable advice

---

## 💰 OpenAI Pricing (as of 2026)

**GPT-4o-mini** (used by this project):
- Very affordable
- ~$0.15 per million input tokens
- ~$0.60 per million output tokens
- Each insight generation costs less than $0.01

**Free Tier:**
- New accounts get $5 free credit
- Good for ~500+ AI insight generations

---

## 🔍 Troubleshooting

### "OpenAI API not configured" Error
- ✅ **Solution**: Add your OpenAI API key to `backend/.env`

### "Failed to fetch competitors"
- ✅ **Solution**: Make sure backend is running on port 5000
- Check: http://localhost:5000/api/competitors

### No Data Showing
- ✅ **Solution**: Check MongoDB connection in backend terminal
- Should see: "Connected to MongoDB"

### AI Insights Loading Forever
- ✅ **Solution**: 
  1. Check console for errors (F12 in browser)
  2. Verify API key is correct in `.env`
  3. Restart backend after adding key

---

## 🎯 Next Steps

1. **Add OpenAI API Key** (see steps above)
2. **Test AI Insights** - Click "Generate AI Insights" on dashboard
3. **Add More Competitors** - Use the "Add Competitor" button
4. **Monitor Alerts** - Real-time notifications about competitor activities

---

## 📝 Alternative: Free AI Options

If you don't want to use OpenAI, we can integrate:
- **Anthropic Claude** - Similar pricing, different model
- **Google Gemini** - Free tier available
- **Ollama** - Completely free, runs locally
- **Hugging Face** - Various free models

Let me know if you want to switch to a free alternative!

---

## ✅ Summary

Your app now uses:
- ✅ Real MongoDB data (not mock data)
- ✅ Real-time AI analysis (needs API key)
- ✅ Live competitor tracking
- ✅ Dynamic insights generation

**Next Action**: Get your OpenAI API key and add it to `backend/.env` to unlock AI features!
