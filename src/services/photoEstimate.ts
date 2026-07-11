import Constants from "expo-constants";

const stripCodeFences = (raw: string) => raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();

const withTimeout = async (input: RequestInfo | URL, init: RequestInit = {}, timeoutMs = 10000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

export type PhotoEstimateItem = {
  name: string;
  estimated_grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export const estimateFoodFromPhoto = async (base64Image: string): Promise<PhotoEstimateItem[]> => {
  const apiKey = Constants.expoConfig?.extra?.anthropicApiKey as string | undefined;
  if (!apiKey) {
    throw new Error("Missing Anthropic API key");
  }

  const response = await withTimeout(
    "https://api.anthropic.com/v1/messages",
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 600,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Identify food in this image and estimate nutrition for the shown portion. Return strict JSON only:
{"items":[{"name":"food name","estimated_grams":150,"calories":250,"protein":20,"carbs":10,"fat":8}]}
No markdown, no explanation.`,
              },
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/jpeg",
                  data: base64Image,
                },
              },
            ],
          },
        ],
      }),
    },
    10000
  );

  if (!response.ok) {
    throw new Error("Photo estimate request failed");
  }

  const payload = await response.json();
  const text = payload?.content?.find((block: any) => block.type === "text")?.text;
  if (!text || typeof text !== "string") {
    throw new Error("No text output from model");
  }

  let parsed: { items?: unknown[] };
  try {
    parsed = JSON.parse(stripCodeFences(text));
  } catch {
    throw new Error("Malformed AI response");
  }
  const items = Array.isArray(parsed?.items) ? parsed.items : [];
  return items
    .map((item) => ({
      name: String(item?.name ?? "").trim(),
      estimated_grams: Number(item?.estimated_grams) || 0,
      calories: Number(item?.calories) || 0,
      protein: Number(item?.protein) || 0,
      carbs: Number(item?.carbs) || 0,
      fat: Number(item?.fat) || 0,
    }))
    .filter((item) => item.name.length > 0);
};
