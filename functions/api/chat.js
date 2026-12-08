
export async function onRequestPost({ request, env }) {
  try {
    const { message } = await request.json();

    if (!message || typeof message !== "string") {
      return Response.json({ error: "कृपया अपना सवाल लिखें।" }, { status: 400 });
    }

    if (!env.GEMINI_API_KEY) {
      return Response.json({ error: "Gemini API Key सेट नहीं है।" }, { status: 500 });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: message }] }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: data.error?.message || "Gemini API में समस्या है।" },
        { status: response.status }
      );
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("") || "जवाब नहीं मिला।";

    return Response.json({ answer });
  } catch (error) {
    return Response.json(
      { error: "सर्वर में समस्या हुई।" },
      { status: 500 }
    );
  }
}

