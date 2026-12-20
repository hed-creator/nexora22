import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI is not configured yet. Add OPENAI_API_KEY to the server environment to enable analysis." },
      { status: 503 }
    );
  }

  let payload: { message?: string; companyContext?: string; history?: Array<{ role: "user" | "assistant"; content: string }> };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const message = payload.message?.trim();
  if (!message) return NextResponse.json({ error: "Write a question or business task first." }, { status: 400 });

  const system = [
    "You are NEXORA, a rigorous business analysis assistant.",
    "Use only facts explicitly supplied by the user in this conversation and company context.",
    "Never invent revenue, costs, conversion rates, market averages, benchmarks, KPIs, dates, or chart values.",
    "If essential information is missing, ask concise clarifying questions before drawing conclusions.",
    "Clearly separate verified facts, calculations derived from supplied facts, hypotheses, and unknowns.",
    "If the user cannot provide a value, keep it unknown. Do not substitute industry averages.",
    "Be practical, structured, candid, and concise."
  ].join(" ");

  const input = [
    { role: "system", content: system },
    ...(payload.companyContext ? [{ role: "system" as const, content: "User-provided company context:\n" + payload.companyContext }] : []),
    ...(Array.isArray(payload.history) ? payload.history.slice(-12).filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string").map(m => ({ role: m.role, content: m.content.slice(0, 6000) })) : []),
    { role: "user", content: message }
  ];

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4.1-mini", messages: input, temperature: 0.25 })
    });
    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json({ error: data?.error?.message || "The AI provider returned an error." }, { status: response.status });
    }
    const answer = data?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return NextResponse.json({ error: "The AI provider returned an empty response." }, { status: 502 });
    }
    return NextResponse.json({ answer });
  } catch {
    return NextResponse.json({ error: "Could not reach the AI provider. Try again later." }, { status: 502 });
  }
}