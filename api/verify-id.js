const PREFERRED_MODELS = [
  'gemini-3-flash-preview',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.0-flash'
];

async function findActiveFlashModel(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    );
    if (!res.ok) return PREFERRED_MODELS[0];
    const data = await res.json();
    const models = (data.models || []).filter((m) => {
      const methods = m.supportedGenerationMethods || [];
      const name = m.name.toLowerCase();
      return (
        methods.includes('generateContent') &&
        !name.includes('tts') &&
        !name.includes('audio') &&
        !name.includes('image') &&
        !name.includes('embedding') &&
        !name.includes('live')
      );
    });

    const flash =
      models.find((m) => m.name.includes('gemini-3') && m.name.includes('flash')) ||
      models.find((m) => m.name.includes('flash-lite')) ||
      models.find((m) => m.name.includes('flash') && !m.name.includes('thinking')) ||
      models.find((m) => m.name.includes('gemini')) ||
      models[0];

    return flash ? flash.name.replace(/^models\//, '') : PREFERRED_MODELS[0];
  } catch {
    return PREFERRED_MODELS[0];
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const { imageDataUrl, expectedName, expectedRoll, expectedCampus } = req.body || {};

  if (!imageDataUrl || typeof imageDataUrl !== 'string') {
    return res.status(400).json({ isValidId: false, reason: 'Missing ID card image.' });
  }

  // Graceful fallback if GEMINI_API_KEY is not configured in Vercel yet
  if (!apiKey) {
    return res.status(200).json({
      isValidId: true,
      skippedAi: true,
      reason: 'AI verification skipped (add GEMINI_API_KEY in Vercel to enable).'
    });
  }

  try {
    const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ isValidId: false, reason: 'Invalid image format.' });
    }

    const mimeType = match[1];
    const base64Data = match[2];

    const prompt = `You are a campus ID card verifier for a student app called Genie.
Inspect this uploaded image carefully and reply ONLY with a valid JSON object (no markdown, no code fences) with these keys:
{
  "isValidId": boolean,
  "detectedName": string,
  "detectedRoll": string,
  "reason": string
}

Rules:
- Set "isValidId": true ONLY if the image clearly shows a real student/college/university ID card (or official academic ID document).
- Set "isValidId": false if it is a random selfie, scenery, meme, blank page, screenshot of something else, or unreadable.
- Expected student info (for context, minor OCR differences or initials are okay): Name="${expectedName || ''}", Roll="${expectedRoll || ''}", Campus="${expectedCampus || ''}".
- Keep "reason" short (1 sentence) explaining why it passed or failed.`;

    const modelName = await findActiveFlashModel(apiKey);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: base64Data } }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return res.status(502).json({
        isValidId: false,
        reason: `Gemini API error (${response.status}): ${errText.slice(0, 140)}`
      });
    }

    const result = await response.json();
    const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return res.status(200).json({
      isValidId: Boolean(parsed.isValidId),
      modelUsed: modelName,
      detectedName: parsed.detectedName || '',
      detectedRoll: parsed.detectedRoll || '',
      reason: parsed.reason || (parsed.isValidId ? 'Student ID verified.' : 'Could not verify ID card.')
    });
  } catch (err) {
    return res.status(500).json({
      isValidId: false,
      reason: err.message || 'Failed to verify ID card with Gemini AI.'
    });
  }
}
