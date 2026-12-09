export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "GEMINI_API_KEY is not configured." });

  const { question, answer } = req.body || {};
  if (typeof question !== "string" || typeof answer !== "string" || !answer.trim()) {
    return res.status(400).json({ error: "A question and spoken answer are required." });
  }
  if (answer.length > 6000) return res.status(413).json({ error: "Please keep your answer under 6,000 characters." });

  const schema = {
    type: "OBJECT",
    properties: {
      corrected_sentence: { type: "STRING" },
      changes: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            original: { type: "STRING" },
            replacement: { type: "STRING" },
            reason: { type: "STRING" }
          },
          required: ["original", "replacement", "reason"],
          propertyOrdering: ["original", "replacement", "reason"]
        }
      },
      overall_feedback: { type: "STRING" }
    },
    required: ["corrected_sentence", "changes", "overall_feedback"],
    propertyOrdering: ["corrected_sentence", "changes", "overall_feedback"]
  };

  const instructions = `You are a precise, encouraging English speaking coach for a Korean learner. Correct the learner's answer while preserving their meaning, ideas, and approximate level. Return concise Korean explanations. Identify meaningful grammar, word choice, collocation, and naturalness improvements, not trivial punctuation. The corrected_sentence must be a natural, speakable version of the whole answer (usually 2-5 sentences). For each change, original must be an exact contiguous phrase copied from the learner's answer, and replacement must be the phrase that should replace it. Prefer the smallest useful phrase-level edits so the UI can show them inline. Do not invent an error when the sentence is already natural. If the learner's answer is already good, changes can be empty. overall_feedback should be one short Korean sentence.`;

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": key,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: instructions }] },
          contents: [
            {
              role: "user",
              parts: [{ text: `Question: ${question}\nLearner's answer: ${answer}` }]
            }
          ],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: schema
          }
        })
      }
    );

    const payload = await response.json();
    if (!response.ok) {
      const message = payload?.error?.message || "Gemini request failed.";
      return res.status(response.status).json({ error: message });
    }

    const outputText = payload.candidates?.[0]?.content?.parts
      ?.filter(part => typeof part.text === "string" && !part.thought)
      ?.map(part => part.text)
      ?.join("");
    if (!outputText) return res.status(502).json({ error: "The AI returned an empty response." });
    return res.status(200).json(JSON.parse(outputText));
  } catch (error) {
    return res.status(500).json({ error: "Could not complete the AI review. Please try again." });
  }
}
