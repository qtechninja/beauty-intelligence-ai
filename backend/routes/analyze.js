const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const analysisModel = require('../models/analysisModel');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const SKIN_TONES = ['Fair', 'Light', 'Light Beige', 'Medium', 'Medium Beige', 'Medium Warm', 'Olive', 'Golden Medium', 'Tan', 'Deep', 'Rich Dark'];
const SKIN_TYPES = ['Normal', 'Dry', 'Oily', 'Combination', 'Normal-Combination', 'Sensitive'];
const ALL_CONCERNS = ['mild dryness', 'oiliness in T-zone', 'uneven tone', 'fine lines', 'dark spots', 'enlarged pores', 'redness', 'hyperpigmentation', 'dehydration lines', 'fatigue signs'];
const ALL_STRENGTHS = ['good elasticity', 'minimal blemishes', 'smooth texture', 'healthy glow', 'even tone', 'minimal pores', 'excellent firmness', 'radiant complexion'];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function range(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generateMockAnalysis() {
  const skinScore = range(55, 92);
  const hydrationScore = range(50, 90);
  const textureScore = range(55, 92);
  const numConcerns = range(0, 3);
  const numStrengths = range(2, 4);

  const concerns = ALL_CONCERNS.slice(0).sort(() => Math.random() - 0.5).slice(0, numConcerns);
  const strengths = ALL_STRENGTHS.slice(0).sort(() => Math.random() - 0.5).slice(0, numStrengths);

  const productRecs = [
    { category: 'Hydration', product: 'Hyaluronic Acid Serum', reason: 'Deeply replenish moisture levels' },
    { category: 'Protection', product: 'SPF 50+ Broad Spectrum', reason: 'Shield from UV damage daily' },
    { category: 'Brightening', product: 'Vitamin C 15% Serum', reason: 'Even skin tone and add glow' },
    { category: 'Repair', product: 'Ceramide Barrier Cream', reason: 'Strengthen protective skin barrier' },
    { category: 'Treatment', product: 'Niacinamide 10% Serum', reason: 'Reduce pores and balance sebum' },
    { category: 'Anti-aging', product: 'Retinol 0.25% Night Cream', reason: 'Stimulate collagen production' },
    { category: 'Eye Care', product: 'Peptide Eye Cream', reason: 'Target fine lines around eyes' },
  ];
  const recommendations = productRecs.sort(() => Math.random() - 0.5).slice(0, 3);

  const avg = Math.round((skinScore + hydrationScore + textureScore) / 3);
  let summary;
  if (avg >= 80) summary = 'Your skin is in excellent health! The analysis reveals strong hydration, smooth texture, and an even complexion. Keep up the fantastic routine.';
  else if (avg >= 65) summary = 'Your skin shows good overall health with targeted areas to improve. Consistent care over the next 4-6 weeks will yield visible results.';
  else summary = 'Your skin has a solid foundation with room to improve hydration and texture. Starting a focused routine will make a significant difference quickly.';

  return {
    skin_tone: pick(SKIN_TONES),
    skin_type: pick(SKIN_TYPES),
    skin_score: skinScore,
    hydration_score: hydrationScore,
    texture_score: textureScore,
    concerns,
    strengths,
    recommendations,
    overall_summary: summary,
    next_steps: [
      'Establish a consistent AM and PM skincare routine',
      'Apply SPF every morning regardless of weather',
      'Stay hydrated — drink at least 8 glasses of water daily',
    ]
  };
}

async function analyzeWithOpenAI(imageBase64, apiKey) {
  const prompt = `You are a professional dermatologist and beauty analyst. Analyze this facial/skin photo and return a structured skin analysis as valid JSON with these exact fields:
{
  "skin_tone": "descriptive tone name",
  "skin_type": "Normal|Dry|Oily|Combination|Sensitive",
  "skin_score": integer 0-100 (overall health),
  "hydration_score": integer 0-100,
  "texture_score": integer 0-100,
  "concerns": ["array of skin concerns, max 4"],
  "strengths": ["array of positive attributes, max 4"],
  "recommendations": [{"category": "string", "product": "string", "reason": "string"}],
  "overall_summary": "2-3 sentences",
  "next_steps": ["2-3 actionable steps"]
}
Be objective and constructive. Return ONLY valid JSON.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: imageBase64, detail: 'high' } }
      ]}],
      max_tokens: 1000,
      response_format: { type: 'json_object' }
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'OpenAI API error');
  return JSON.parse(data.choices[0].message.content);
}

router.post('/', requireAuth, async (req, res) => {
  try {
    const { imageData } = req.body;
    if (!imageData) return res.status(400).json({ error: 'Image data is required' });

    let imageUrl = null;
    if (imageData.startsWith('data:image/')) {
      const match = imageData.match(/^data:image\/(\w+);base64,(.+)$/);
      if (!match) return res.status(400).json({ error: 'Invalid image format' });
      const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
      const buffer = Buffer.from(match[2], 'base64');
      const filename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${ext}`;
      const uploadsDir = path.join(__dirname, '..', 'uploads');
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
      fs.writeFileSync(path.join(uploadsDir, filename), buffer);
      imageUrl = `/uploads/${filename}`;
    }

    let analysis;
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      analysis = await analyzeWithOpenAI(imageData, apiKey);
    } else {
      await new Promise(r => setTimeout(r, 1500));
      analysis = generateMockAnalysis();
    }

    const saved = analysisModel.create(req.app.locals.db, req.user.id, {
      ...analysis,
      image_url: imageUrl
    });

    res.status(201).json({ data: saved });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

module.exports = router;
