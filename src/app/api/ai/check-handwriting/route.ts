import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, mimeType, problemContext } = body as {
      imageBase64?: string;
      mimeType?: string;
      problemContext?: string;
    };

    if (!imageBase64) {
      return NextResponse.json({ error: "Handwritten solution image is required." }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const prompt = `You are a strict Civil Engineering Board Exam (CELE) handwritten solution checker.
Problem context: ${problemContext || "Not provided — read the problem from the handwritten sheet."}
Inspect the uploaded handwritten calculation image carefully:
1. Transcribe the equations and numbers you can read with high confidence. If any symbol or digit is illegible, explicitly ask for clarification rather than guessing.
2. Verify formulas, substitutions, unit conversions, and arithmetic step by step.
3. Identify the FIRST incorrect step (if any), explain why it is wrong, and provide the corrected calculation.`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      mimeType: mimeType || "image/jpeg",
                      data: imageBase64.replace(/^data:[^;]+;base64,/, ""),
                    },
                  },
                ],
              },
            ],
          }),
        }
      );

      if (res.ok) {
        const json = await res.json();
        const analysis =
          json?.candidates?.[0]?.content?.parts?.[0]?.text ||
          "Could not analyze image.";
        return NextResponse.json({ configured: true, analysis, provider: `Gemini Vision (${model})` });
      }
    }

    return NextResponse.json({
      configured: false,
      provider: "Vision API Not Configured",
      analysis:
        "Handwritten OCR & equation verification requires a server-side vision API key (`GEMINI_API_KEY` in `.env.local` or Netlify Environment Variables). Your image was received cleanly, and CELE MASTERY refuses to fabricate OCR readings without a configured vision model.",
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
