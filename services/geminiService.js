const { GoogleGenAI } = require('@google/genai');
require('dotenv').config(); // ← KAN AYAA LAGU DARAY

// Initialize Gemini only if API key exists
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

/**
 * Analyze student assessment answers using Gemini AI.
 * Falls back to rule-based analysis if API key is missing or AI fails.
 */
const analyzeAssessment = async (answers, faculties) => {
  // Fallback if no API key
  if (!ai) {
    console.log('⚠️  GEMINI_API_KEY not set — using fallback analysis');
    return fallbackAnalysis(answers, faculties);
  }

  try {
    // Build compact faculty context from DB
    const facultyContext = faculties.map((f) => ({
      name: f.name,
      category: f.category,
      description: f.description,
      skills: f.skills || [],
      careers: f.careerOpportunities || [],
      subjects: f.subjects || [],
    }));

    // Format answers nicely for AI
    const formattedAnswers = answers
      .map((a, i) => {
        const type = a.questionType || 'multiple-choice';
        if (type === 'text-number') {
          return `${i + 1}. ${a.question}\n   Confidence (1-10): ${a.numberValue ?? 'N/A'}\n   Free-time text: ${a.textValue || 'N/A'}`;
        }
        return `${i + 1}. ${a.question}\n   Answer: ${a.answer || a.textValue || 'N/A'}`;
      })
      .join('\n');

        const prompt = `
You are a career guidance assistant for HAGE, a student guidance platform in Somalia.

A student completed an 8-question assessment (6 multiple-choice + 2 input questions).
Their answers:

${formattedAnswers}

Available faculties (from HAGE database):
${JSON.stringify(facultyContext, null, 2)}

STRICT RULES:
1. Recommend AT MOST 3 faculties (ideally 2), choosing ONLY the best matches from the list above.
2. Do NOT include weak or unrelated faculties. Quality over quantity.
3. Use EXACT faculty names from the list above.
4. The "reason" must be short, specific, and directly tied to the student's answers.
5. The "summary" must be a beautiful, encouraging 2-4 sentence paragraph explaining the student's profile and why these faculties fit.

Return a valid JSON object ONLY (no markdown, no extra text):

{
  "recommendedFaculties": [
    { "facultyName": "exact name from list", "reason": "specific reason tied to answers" }
  ],
  "careers": ["career1", "career2", "career3"],
  "skills": ["skill1", "skill2", "skill3"],
  "strengths": ["strength1", "strength2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "summary": "beautiful 2-4 sentence summary"
}
`;
    // NEW SDK CALL
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json', // Force JSON output
      },
    });

    const text = response.text;

    // Parse JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.warn('⚠️  AI returned no JSON — using fallback');
      return fallbackAnalysis(answers, faculties);
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      recommendedFaculties: parsed.recommendedFaculties || [],
      careers: parsed.careers || [],
      skills: parsed.skills || [],
      strengths: parsed.strengths || [],
      suggestions: parsed.suggestions || [],
      aiSummary: parsed.summary || '',
    };
  } catch (error) {
    console.error('❌ Gemini error:', error.message);
    return fallbackAnalysis(answers, faculties);
  }
};

/**
 * Rule-based fallback analysis when Gemini is unavailable.
 */
const fallbackAnalysis = (answers, faculties) => {
  const answerParts = answers.map((a) => {
    const parts = [];
    if (a.answer) parts.push(a.answer);
    if (a.textValue) parts.push(a.textValue);
    if (typeof a.numberValue === 'number') parts.push(`confidence ${a.numberValue}`);
    return parts.join(' ');
  });

  const answerText = answerParts.join(' ').toLowerCase();

  const scores = faculties.map((f) => {
    let score = 0;
    const keywords = [
      ...(f.skills || []),
      ...(f.careerOpportunities || []),
      ...(f.subjects || []),
      f.name,
      f.category,
    ]
      .filter(Boolean)
      .map((k) => k.toLowerCase());

    keywords.forEach((kw) => {
      if (answerText.includes(kw)) score += 3;
      else {
        const shortKw = kw.split(' ')[0];
        if (shortKw.length > 3 && answerText.includes(shortKw)) score += 1;
      }
    });

    return { faculty: f, score };
  });

  scores.sort((a, b) => b.score - a.score);

  let top = scores.slice(0, 3).filter((s) => s.score > 0);
  if (top.length === 0) {
    top = scores.slice(0, 2);
  }

  const topFaculties = top.map((t) => t.faculty);

  return {
    recommendedFaculties: top.map((t) => ({
      facultyName: t.faculty.name,
      reason: `Your answers show interest in ${t.faculty.category}. Consider exploring this faculty further.`,
    })),
    careers: [
      ...new Set(topFaculties.flatMap((f) => f.careerOpportunities || [])),
    ].slice(0, 6),
    skills: [
      ...new Set(topFaculties.flatMap((f) => f.skills || [])),
    ].slice(0, 6),
    strengths: [
      'Interest in self-discovery',
      'Willingness to explore academic options',
    ],
    suggestions: [
      'Explore the recommended faculties in detail.',
      'Talk to professionals or students in these fields.',
      'Review your saved faculties and compare.',
    ],
    aiSummary:
      'Based on your answers, these faculties may match your interests. Use this as a guide, not a final decision.',
  };
};

module.exports = { analyzeAssessment };