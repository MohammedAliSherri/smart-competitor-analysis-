import OpenAI from "openai";
import Competitor from "../models/Competitor.js";
import Alert from "../models/Alert.js";
import { get } from "../data/store.js";

// Initialize OpenRouter client only if API key is available
function getClient() {
  if (!process.env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY === 'YOUR_OPENROUTER_KEY_HERE') {
    return null;
  }
  
  return new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
    defaultHeaders: {
      "HTTP-Referer": "http://localhost:5173",
      "X-Title": "Competitor Analysis Platform"
    }
  });
}

// Helper function to fetch data from MongoDB or JSON store
async function fetchData() {
  let competitors = [];
  let alerts = [];

  try {
    competitors = await Competitor.find().lean();
    alerts = await Alert.find().lean();
    
    // If MongoDB is empty, fallback to JSON store
    if (competitors.length === 0) {
      competitors = await get('competitors');
    }
    if (alerts.length === 0) {
      alerts = await get('alerts');
    }
  } catch (err) {
    // If MongoDB fails, use JSON store
    competitors = await get('competitors');
    alerts = await get('alerts');
  }

  return { competitors, alerts };
}

export async function getAiInsights(req, res) {
  try {
    // Check if OpenAI client is initialized
    const client = getClient();
    if (!client) {
      return res.status(503).json({ 
        error: "OpenRouter API not configured", 
        hint: "Please add your OPENROUTER_API_KEY to backend/.env file",
        details: "The OPENROUTER_API_KEY environment variable is missing or set to placeholder value"
      });
    }

    const { windowDays = 14 } = req.body || {};

    // Get real data from MongoDB or fallback to JSON store
    const { competitors, alerts } = await fetchData();

    // Calculate basic stats
    const stats = {
      totalCompetitors: competitors.length,
      activeMonitoring: competitors.filter(c => c.status === 'active').length,
      totalAlerts: alerts.length,
      avgMarketShare: (competitors.reduce((sum, c) => sum + (c.marketShare || 0), 0) / Math.max(1, competitors.length)).toFixed(1)
    };

    // Get recent alerts (within windowDays)
    const windowDate = new Date();
    windowDate.setDate(windowDate.getDate() - windowDays);
    const recentAlerts = alerts.filter(alert => 
      new Date(alert.timestamp || alert.createdAt) >= windowDate
    );

    // Prepare data for AI
    const payload = {
      windowDays,
      stats,
      competitors: competitors.map(c => ({
        name: c.name,
        industry: c.industry,
        marketShare: c.marketShare,
        status: c.status,
        metrics: c.metrics
      })),
      recentAlerts: recentAlerts.map(a => ({
        type: a.type,
        severity: a.severity,
        competitor: a.competitor,
        message: a.message
      }))
    };

    const prompt = `
You are a competitor analysis assistant for small businesses.
Analyze the following competitor data and provide strategic insights.

DATA:
${JSON.stringify(payload, null, 2)}

Please provide:
1) **Summary** (3-5 lines overview of the competitive landscape)
2) **5 Key Insights** (bullet points about trends, patterns, and important observations)
3) **Top 3 Risks** (potential threats or concerns)
4) **Top 3 Opportunities** (areas for competitive advantage or growth)
5) **3 Recommended Actions** (specific, actionable steps to take)

Format your response clearly with headers and bullet points for easy reading.
`;

    const resp = await client.chat.completions.create({
      model: process.env.OPENROUTER_MODEL || "mistralai/mistral-7b-instruct:free",
      messages: [
        { role: "system", content: "You are a business intelligence expert specializing in competitive analysis. Be concise, actionable, and data-driven in your insights." },
        { role: "user", content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 1500
    });

    const text = resp.choices?.[0]?.message?.content ?? "";
    res.json({ text, dataSnapshot: { stats, competitorCount: competitors.length, alertCount: recentAlerts.length } });
  } catch (e) {
    console.error("AI Insights Error:", e);
    res.status(500).json({ 
      error: "AI analysis failed", 
      details: String(e?.message || e),
      hint: e?.message?.includes('API key') ? "Please check your OPENAI_API_KEY in backend/.env" : undefined
    });
  }
}

// Get AI-enhanced analysis for each competitor
export async function getAiCompetitorAnalysis(req, res) {
  try {
    const client = getClient();
    if (!client) {
      return res.status(503).json({ 
        error: "OpenRouter API not configured",
        hint: "Please add your OPENROUTER_API_KEY to backend/.env file"
      });
    }

    const { competitors, alerts } = await fetchData();

    // Generate AI analysis for each competitor
    const analyses = await Promise.all(
      competitors.slice(0, 5).map(async (competitor) => { // Limit to 5 to avoid rate limits
        const competitorAlerts = alerts.filter(a => 
          a.competitor === competitor.name || a.competitorId === (competitor._id || competitor.id)
        );

        const prompt = `Analyze this competitor in 2-3 concise sentences:

Competitor: ${competitor.name}
Industry: ${competitor.industry}
Market Share: ${competitor.marketShare}%
Web Traffic: ${competitor.metrics?.webTraffic || 'N/A'}
Growth Rate: ${competitor.metrics?.growthRate || 0}%
Recent Alerts: ${competitorAlerts.length}

Provide: 1) Key strength, 2) Main risk, 3) Strategic recommendation.`;

        try {
          const resp = await client.chat.completions.create({
            model: process.env.OPENROUTER_MODEL || "mistralai/mistral-7b-instruct:free",
            messages: [
              { role: "system", content: "You are a concise business analyst. Provide brief, actionable insights." },
              { role: "user", content: prompt }
            ],
            temperature: 0.4,
            max_tokens: 200
          });

          return {
            competitorId: competitor._id || competitor.id,
            competitorName: competitor.name,
            analysis: resp.choices?.[0]?.message?.content || "Analysis unavailable",
            riskLevel: competitorAlerts.filter(a => a.severity === 'high' || a.severity === 'critical').length > 0 ? 'high' : 'medium'
          };
        } catch (err) {
          console.error(`AI analysis failed for ${competitor.name}:`, err);
          return {
            competitorId: competitor._id || competitor.id,
            competitorName: competitor.name,
            analysis: "AI analysis unavailable",
            riskLevel: 'unknown'
          };
        }
      })
    );

    res.json({ analyses, total: analyses.length });
  } catch (e) {
    console.error("AI Competitor Analysis Error:", e);
    res.status(500).json({ 
      error: "Failed to generate competitor analysis",
      details: String(e?.message || e)
    });
  }
}

// Get AI-enhanced dashboard stats with predictions
export async function getAiDashboardStats(req, res) {
  try {
    const client = getClient();
    if (!client) {
      // Return basic stats without AI enhancement
      const { competitors, alerts } = await fetchData();
      const stats = {
        totalCompetitors: competitors.length,
        activeMonitoring: competitors.filter(c => c.status === 'active').length,
        totalAlerts: alerts.length,
        avgMarketShare: (competitors.reduce((sum, c) => sum + (c.marketShare || 0), 0) / Math.max(1, competitors.length)).toFixed(1),
        aiEnhanced: false
      };
      return res.json(stats);
    }

    const { competitors, alerts } = await fetchData();

    // Calculate basic stats
    const stats = {
      totalCompetitors: competitors.length,
      activeMonitoring: competitors.filter(c => c.status === 'active').length,
      totalAlerts: alerts.length,
      avgMarketShare: (competitors.reduce((sum, c) => sum + (c.marketShare || 0), 0) / Math.max(1, competitors.length)).toFixed(1)
    };

    // Get AI prediction for next period
    const prompt = `Based on this competitive data, provide a one-sentence prediction:

Total Competitors: ${stats.totalCompetitors}
Active Monitoring: ${stats.activeMonitoring}
Total Alerts: ${stats.totalAlerts}
Avg Market Share: ${stats.avgMarketShare}%
Recent High Alerts: ${alerts.filter(a => a.severity === 'high' || a.severity === 'critical').length}

Predict the most likely market development in the next 30 days.`;

    try {
      const resp = await client.chat.completions.create({
        model: process.env.OPENROUTER_MODEL || "mistralai/mistral-7b-instruct:free",
        messages: [
          { role: "system", content: "You are a market analyst. Provide one clear prediction sentence." },
          { role: "user", content: prompt }
        ],
        temperature: 0.5,
        max_tokens: 100
      });

      stats.aiPrediction = resp.choices?.[0]?.message?.content || null;
      stats.aiEnhanced = true;
    } catch (err) {
      console.error("AI prediction failed:", err);
      stats.aiEnhanced = false;
    }

    res.json(stats);
  } catch (e) {
    console.error("AI Dashboard Stats Error:", e);
    res.status(500).json({ error: "Failed to generate dashboard stats" });
  }
}
