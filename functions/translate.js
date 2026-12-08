
export async function onRequestPost({ request, env }) {
  try {
    const { text, targetLanguage } = await request.json();

    if (!text || typeof text !== "string" || !targetLanguage) {
      return Response.json(
        { error: "टेक्स्ट और भाषा चुनें।" },
        { status: 400 }
      );
    }

    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: "Gemini API Key सेट नहीं है।" },
        { status: 500 }
      );
    }

    const prompt = `Translate the following text into the language with code "${targetLanguage}". Return only the translated text. Do not add explanations or quotation marks.

Text:
${text}`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: data.error?.message || "अनुवाद सेवा में समस्या है।" },
        { status: response.status }
      );
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("") || "अनुवाद नहीं मिला।";

    return Response.json({ answer });

  } catch (error) {
    return Response.json(
      { error: "सर्वर में समस्या हुई।" },
      { status: 500 }
    );
  }
}
