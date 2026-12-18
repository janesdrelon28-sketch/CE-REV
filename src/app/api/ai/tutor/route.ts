import { NextRequest, NextResponse } from "next/server";
import { CELE_FORMULAS } from "@/data/formulas";
import { CELE_LESSONS } from "@/data/lessons";
import { CELE_PROBLEMS } from "@/data/problems";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

interface TutorRequest {
  message: string;
  mode: string;
  history?: { role: "user" | "assistant"; content: string }[];
}

function retrieveRelevantContext(query: string) {
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);

  const scoreText = (text: string) => {
    const lower = text.toLowerCase();
    return terms.reduce((acc, t) => acc + (lower.includes(t) ? 1 : 0), 0);
  };

  const citations: { title: string; source: string; provenance: string; snippet: string }[] = [];

  // 1. Search Drive inventory extracted text first (primary knowledge base)
  const invPath = path.resolve(process.cwd(), "data", "drive-inventory.json");
  if (existsSync(invPath)) {
    try {
      const inv = JSON.parse(readFileSync(invPath, "utf-8"));
      for (const file of inv.files || []) {
        const sc = scoreText(`${file.originalFilename} ${file.extractedTextPreview || ""}`);
        if (sc > 0) {
          citations.push({
            title: file.originalFilename,
            source: file.drivePath,
            provenance: "Drive Source",
            snippet: (file.extractedTextPreview || "").slice(0, 320),
          });
        }
      }
    } catch {
      // ignore
    }
  }

  // 2. Search verified CELE lessons
  const rankedLessons = CELE_LESSONS.map((l) => ({
    l,
    score: scoreText(`${l.title} ${l.overview} ${l.detailedExplanation.join(" ")}`),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  for (const { l } of rankedLessons) {
    citations.push({
      title: l.title,
      source: l.sourceRef,
      provenance: l.provenance,
      snippet: l.overview,
    });
  }

  // 3. Search verified formulas
  const rankedFormulas = CELE_FORMULAS.map((f) => ({
    f,
    score: scoreText(`${f.name} ${f.application} ${f.notes}`),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  for (const { f } of rankedFormulas) {
    citations.push({
      title: f.name,
      source: f.sourceRef,
      provenance: f.provenance,
      snippet: `Equation: ${f.latex} | Units: ${f.units} | ${f.exampleProblem}`,
    });
  }

  // 4. Search problems
  const rankedProblems = CELE_PROBLEMS.map((p) => ({
    p,
    score: scoreText(`${p.statement} ${p.engineeringPrinciple}`),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 1);

  for (const { p } of rankedProblems) {
    citations.push({
      title: `Practice Problem (${p.examGroup})`,
      source: p.sourceRef,
      provenance: p.provenance,
      snippet: p.statement,
    });
  }

  return citations;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as TutorRequest;
    const message = (body.message || "").trim();
    const mode = body.mode || "Detailed Engineering Explanation";

    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const citations = retrieveRelevantContext(message);
    const provider = process.env.AI_PROVIDER || "gemini";
    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    const systemPrompt = `You are the CELE MASTERY AI Civil Engineering Tutor for the Philippine Civil Engineering Licensure Examination (PRC CELE: MSTC 35%, HGE 30%, PSAD 35%).
Active Tutor Mode: ${mode}.
Rules:
1. Ground your explanation in the retrieved context below. Cite exact source names. Never fabricate citations.
2. Clearly distinguish retrieved source material from supplementary AI explanation.
3. Show step-by-step derivations, SI units, and dimensional checks.
4. Keep mathematical notation crisp and clear.

Retrieved Context:
${citations.length > 0 ? citations.map((c, i) => `[${i + 1}] (${c.provenance}) ${c.title} — ${c.source}: ${c.snippet}`).join("\n") : "No directly matching imported Drive document found; use verified Civil Engineering principles and state this clearly."}`;

    // Real Gemini API call when configured
    if (provider === "gemini" && geminiKey) {
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [
              ...(body.history || []).slice(-6).map((h) => ({
                role: h.role === "assistant" ? "model" : "user",
                parts: [{ text: h.content }],
              })),
              { role: "user", parts: [{ text: message }] },
            ],
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const reply =
          json?.candidates?.[0]?.content?.parts?.[0]?.text ||
          "No response generated by Gemini.";
        return NextResponse.json({
          reply,
          provider: `Gemini (${model})`,
          configured: true,
          citations,
        });
      }
    }

    // Real OpenAI API call when configured
    if (openaiKey) {
      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            ...(body.history || []).slice(-6),
            { role: "user", content: message },
          ],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const reply = json?.choices?.[0]?.message?.content || "No response generated.";
        return NextResponse.json({
          reply,
          provider: `OpenAI (${model})`,
          configured: true,
          citations,
        });
      }
    }

    // Transparent local knowledge-base retrieval fallback when no LLM API key is configured
    const replyLines = [
      `**Local Knowledge Base Retrieval (${mode})**`,
      `*(Live LLM generation requires setting \`GEMINI_API_KEY\` or \`OPENAI_API_KEY\` in \`.env.local\` or Netlify Environment Variables.)*`,
      "",
    ];

    if (citations.length > 0) {
      replyLines.push(`Found **${citations.length} verified reference(s)** matching your query:`);
      citations.forEach((c, i) => {
        replyLines.push(`\n**${i + 1}. ${c.title}** *(${c.provenance} — ${c.source})*\n${c.snippet}`);
      });
    } else {
      replyLines.push(
        "No exact match was found in the currently indexed Drive files or core CELE reference bank. Try keywords like **beam deflection**, **RC beam**, **Manning**, **Darcy-Weisbach**, **soil phase**, **Rankine**, **horizontal curve**, or **stopping sight distance** — or configure `GEMINI_API_KEY` for open-ended AI tutoring."
      );
    }

    return NextResponse.json({
      reply: replyLines.join("\n"),
      provider: "Local CELE Knowledge Base (API Key Not Configured)",
      configured: false,
      citations,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
