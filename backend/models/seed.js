const crypto = require('crypto');

function hashPassword(pwd) {
  return crypto.createHash('sha256').update(pwd).digest('hex');
}

const SEED_ANALYSES = [
  {
    image_url: 'https://picsum.photos/seed/skin1/400/400',
    skin_score: 62, hydration_score: 58, texture_score: 71,
    skin_tone: 'Light Beige', skin_type: 'Combination',
    concerns: JSON.stringify(['mild dryness', 'uneven tone', 'enlarged pores']),
    strengths: JSON.stringify(['good elasticity', 'minimal blemishes']),
    recommendations: JSON.stringify([
      { category: 'Hydration', product: 'Hyaluronic Acid Serum', reason: 'Replenish moisture barrier' },
      { category: 'Toning', product: 'Niacinamide 10% Serum', reason: 'Even skin tone and minimize pores' },
      { category: 'Protection', product: 'SPF 50 Broad Spectrum', reason: 'Prevent further UV damage' }
    ]),
    overall_summary: 'Your skin shows moderate hydration levels with some uneven texture. Starting a consistent routine will yield noticeable improvements within 4-6 weeks.',
    next_steps: JSON.stringify(['Introduce a hyaluronic acid serum morning and night', 'Apply SPF every morning without fail']),
    created_at: '2026-01-15T08:30:00.000Z'
  },
  {
    image_url: 'https://picsum.photos/seed/skin2/400/400',
    skin_score: 65, hydration_score: 61, texture_score: 73,
    skin_tone: 'Light Beige', skin_type: 'Combination',
    concerns: JSON.stringify(['mild dryness', 'fine lines around eyes']),
    strengths: JSON.stringify(['improved elasticity', 'reduced redness']),
    recommendations: JSON.stringify([
      { category: 'Anti-aging', product: 'Retinol 0.25% Night Cream', reason: 'Stimulate collagen production' },
      { category: 'Eye Care', product: 'Peptide Eye Cream', reason: 'Target fine lines' },
      { category: 'Cleansing', product: 'Gentle Foam Cleanser', reason: 'Preserve natural oils' }
    ]),
    overall_summary: 'Slight improvement noted since last analysis. Skin hydration is trending upward and tone is becoming more even.',
    next_steps: JSON.stringify(['Add retinol 2 nights per week', 'Use eye cream daily before moisturizer']),
    created_at: '2026-01-28T09:15:00.000Z'
  },
  {
    image_url: 'https://picsum.photos/seed/skin3/400/400',
    skin_score: 68, hydration_score: 64, texture_score: 75,
    skin_tone: 'Medium', skin_type: 'Normal-Combination',
    concerns: JSON.stringify(['slight oiliness in T-zone', 'minor dark spots']),
    strengths: JSON.stringify(['good moisture balance', 'smooth cheeks']),
    recommendations: JSON.stringify([
      { category: 'Brightening', product: 'Vitamin C 15% Serum', reason: 'Fade dark spots and brighten' },
      { category: 'Balancing', product: 'BHA Toner (2% Salicylic)', reason: 'Control T-zone oil' },
      { category: 'Hydration', product: 'Lightweight Gel Moisturizer', reason: 'Hydrate without adding oil' }
    ]),
    overall_summary: 'Steady progress is visible. Your skin barrier is strengthening and overall radiance is improving.',
    next_steps: JSON.stringify(['Start Vitamin C serum in the morning', 'Exfoliate with BHA toner twice weekly']),
    created_at: '2026-02-10T10:00:00.000Z'
  },
  {
    image_url: 'https://picsum.photos/seed/skin4/400/400',
    skin_score: 72, hydration_score: 69, texture_score: 78,
    skin_tone: 'Medium', skin_type: 'Normal',
    concerns: JSON.stringify(['minor hyperpigmentation', 'seasonal dryness']),
    strengths: JSON.stringify(['excellent texture', 'minimal pores', 'good colour']),
    recommendations: JSON.stringify([
      { category: 'Brightening', product: 'Alpha Arbutin Serum', reason: 'Target hyperpigmentation' },
      { category: 'Repair', product: 'Ceramide Barrier Cream', reason: 'Protect against seasonal dryness' },
      { category: 'Mask', product: 'Hydrating Sheet Mask', reason: 'Weekly boost of moisture' }
    ]),
    overall_summary: 'Impressive improvement! Skin texture has noticeably smoothed and hydration levels are healthy. The hyperpigmentation is the primary remaining concern.',
    next_steps: JSON.stringify(['Apply alpha arbutin under SPF daily', 'Use a weekly hydrating mask on Sundays']),
    created_at: '2026-02-24T11:00:00.000Z'
  },
  {
    image_url: 'https://picsum.photos/seed/skin5/400/400',
    skin_score: 75, hydration_score: 71, texture_score: 80,
    skin_tone: 'Medium Warm', skin_type: 'Normal',
    concerns: JSON.stringify(['faint dark spots', 'mild dehydration lines']),
    strengths: JSON.stringify(['great texture', 'healthy glow', 'reduced pores']),
    recommendations: JSON.stringify([
      { category: 'Hydration', product: 'Sodium PCA Toner', reason: 'Boost skin water content' },
      { category: 'Treatment', product: 'Tranexamic Acid Serum', reason: 'Fade remaining dark spots' },
      { category: 'Sleep', product: 'Overnight Sleeping Mask', reason: 'Repair and replenish overnight' }
    ]),
    overall_summary: 'Your skin is thriving! Visible glow and improved texture are clear signs the routine is working. Minor spots are fading.',
    next_steps: JSON.stringify(['Stick to current routine consistently', 'Add an overnight sleeping mask 3x per week']),
    created_at: '2026-03-08T09:30:00.000Z'
  },
  {
    image_url: 'https://picsum.photos/seed/skin6/400/400',
    skin_score: 78, hydration_score: 74, texture_score: 82,
    skin_tone: 'Medium Warm', skin_type: 'Normal',
    concerns: JSON.stringify(['very mild uneven tone', 'occasional dryness']),
    strengths: JSON.stringify(['radiant complexion', 'smooth texture', 'excellent elasticity']),
    recommendations: JSON.stringify([
      { category: 'Advanced Care', product: 'Peptide Complex Serum', reason: 'Boost collagen for long-term firmness' },
      { category: 'Maintenance', product: 'AHA Weekly Exfoliant', reason: 'Maintain smooth texture' },
      { category: 'Nutrition', product: 'Omega-3 Supplements', reason: 'Nourish skin from within' }
    ]),
    overall_summary: 'Excellent results across all metrics. Your skin health is significantly above average for your age group. Focus shifts to maintenance and prevention.',
    next_steps: JSON.stringify(['Introduce weekly AHA exfoliant', 'Consider adding peptide serum to PM routine']),
    created_at: '2026-03-22T10:45:00.000Z'
  },
  {
    image_url: 'https://picsum.photos/seed/skin7/400/400',
    skin_score: 80, hydration_score: 76, texture_score: 83,
    skin_tone: 'Golden Medium', skin_type: 'Normal',
    concerns: JSON.stringify(['slight fatigue signs', 'mild dullness']),
    strengths: JSON.stringify(['beautiful glow', 'very smooth texture', 'even tone']),
    recommendations: JSON.stringify([
      { category: 'Brightening', product: 'Glow Essence with Niacinamide', reason: 'Enhance natural radiance' },
      { category: 'Recovery', product: 'Vitamin E + C Night Oil', reason: 'Overnight brightening treatment' },
      { category: 'Lifestyle', product: 'Increase water intake', reason: 'Hydrate from within' }
    ]),
    overall_summary: 'Your skin looks fantastic! The combination of texture, tone, and hydration is impressive. Minor adjustments to lifestyle will push scores even higher.',
    next_steps: JSON.stringify(['Drink at least 2.5L water daily', 'Get 7-8 hours sleep for optimal skin repair']),
    created_at: '2026-04-05T08:00:00.000Z'
  },
  {
    image_url: 'https://picsum.photos/seed/skin8/400/400',
    skin_score: 82, hydration_score: 79, texture_score: 85,
    skin_tone: 'Golden Medium', skin_type: 'Normal',
    concerns: JSON.stringify(['minimal concerns noted']),
    strengths: JSON.stringify(['exceptional radiance', 'poreless appearance', 'plump hydration', 'even tone']),
    recommendations: JSON.stringify([
      { category: 'Luxury Care', product: 'Growth Factor Serum', reason: 'Accelerate skin renewal' },
      { category: 'Prevention', product: 'Antioxidant Day Cream', reason: 'Shield from environmental stressors' },
      { category: 'Pro Treatment', product: 'Monthly HydraFacial', reason: 'Professional deep cleanse and hydrate' }
    ]),
    overall_summary: 'Spectacular skin health achieved! You are in the top 15% percentile for overall skin condition. Results of consistent dedication are clearly visible.',
    next_steps: JSON.stringify(['Consider professional treatments to maintain results', 'Document progress photos monthly']),
    created_at: '2026-04-18T09:00:00.000Z'
  },
  {
    image_url: 'https://picsum.photos/seed/skin9/400/400',
    skin_score: 85, hydration_score: 81, texture_score: 87,
    skin_tone: 'Golden Warm', skin_type: 'Normal',
    concerns: JSON.stringify([]),
    strengths: JSON.stringify(['glass skin texture', 'deep hydration', 'luminous complexion', 'excellent firmness']),
    recommendations: JSON.stringify([
      { category: 'Maintenance', product: 'Minimal Clean Routine', reason: 'Less is more at this level' },
      { category: 'Advanced', product: 'LED Light Therapy Device', reason: 'Maintain collagen production at home' },
      { category: 'Diet', product: 'Antioxidant-rich foods', reason: 'Berries, greens for skin protection' }
    ]),
    overall_summary: 'Incredible achievement! Your skin exhibits characteristics of premium skin health — deep hydration, glass-smooth texture, and enviable luminosity. Maintain and protect.',
    next_steps: JSON.stringify(['Continue current winning routine', 'Consider adding LED therapy for maintenance']),
    created_at: '2026-05-03T10:00:00.000Z'
  },
  {
    image_url: 'https://picsum.photos/seed/skin10/400/400',
    skin_score: 88, hydration_score: 84, texture_score: 90,
    skin_tone: 'Golden Warm', skin_type: 'Normal',
    concerns: JSON.stringify([]),
    strengths: JSON.stringify(['elite skin health', 'deep plump hydration', 'flawless texture', 'radiant glow', 'excellent firmness']),
    recommendations: JSON.stringify([
      { category: 'Elite Care', product: 'Continued Minimal Routine', reason: 'Skin is performing at its peak' },
      { category: 'Pro', product: 'Quarterly Pro Facial', reason: 'Professional maintenance every 3 months' },
      { category: 'Longevity', product: 'Collagen Peptides Supplement', reason: 'Support skin from the inside' }
    ]),
    overall_summary: 'Elite level skin health! An 88/100 overall score places you in the top 5% globally. This is the result of months of consistent, evidence-based skincare. Exceptional work!',
    next_steps: JSON.stringify(['Share your routine — it\'s working perfectly!', 'Schedule quarterly check-ins to track maintenance']),
    created_at: '2026-05-15T09:00:00.000Z'
  }
];

function seedData(db) {
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@beautyai.com');
  if (existingUser) return;

  const insertUser = db.prepare(`
    INSERT INTO users (email, password, name) VALUES (?, ?, ?)
  `);
  const result = insertUser.run('demo@beautyai.com', hashPassword('demo123'), 'Sarah Chen');
  const userId = result.lastInsertRowid;

  const insertAnalysis = db.prepare(`
    INSERT INTO analyses (user_id, image_url, skin_score, hydration_score, texture_score,
      skin_tone, skin_type, concerns, strengths, recommendations, overall_summary, next_steps, raw_response, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const analysisIds = [];
  for (const a of SEED_ANALYSES) {
    const raw = JSON.stringify({
      skin_tone: a.skin_tone, skin_type: a.skin_type,
      skin_score: a.skin_score, hydration_score: a.hydration_score, texture_score: a.texture_score,
      concerns: JSON.parse(a.concerns), strengths: JSON.parse(a.strengths),
      recommendations: JSON.parse(a.recommendations),
      overall_summary: a.overall_summary,
      next_steps: JSON.parse(a.next_steps)
    });
    const r = insertAnalysis.run(
      userId, a.image_url, a.skin_score, a.hydration_score, a.texture_score,
      a.skin_tone, a.skin_type, a.concerns, a.strengths, a.recommendations,
      a.overall_summary, a.next_steps, raw, a.created_at
    );
    analysisIds.push(r.lastInsertRowid);
  }

  // Seed one comparison: first vs last analysis
  const delta = JSON.stringify({
    skin_score: SEED_ANALYSES[9].skin_score - SEED_ANALYSES[0].skin_score,
    hydration_score: SEED_ANALYSES[9].hydration_score - SEED_ANALYSES[0].hydration_score,
    texture_score: SEED_ANALYSES[9].texture_score - SEED_ANALYSES[0].texture_score
  });
  db.prepare(`
    INSERT INTO comparisons (user_id, before_analysis_id, after_analysis_id, score_delta, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(userId, analysisIds[0], analysisIds[9], delta, '2026-05-15T12:00:00.000Z');
}

module.exports = { seedData };
