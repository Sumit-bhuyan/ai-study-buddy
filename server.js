const express = require("express");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
try {
const { conversation } = req.body;

    if (!Array.isArray(conversation)) {
        return res.status(400).json({
            error: "Invalid conversation"
        });
    }

    const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": process.env.GEMINI_API_KEY
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{
                        text: "You are AI Study Buddy. Explain concepts in simple language and help students learn programming."
                    }]
                },
                contents: conversation
            })
        }
    );

    const data = await response.json();
    console.log("Gemini API status:",response.status, data);

    if (!response.ok) {
        return res.status(response.status).json({
            error: data.error?.message || "AI request failed"
        });
    }

    const answer = data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("");

    res.json({
        answer: answer || "No response received."
    });

} catch (error) {
    console.error(error);

    res.status(500).json({
        error: "Server error"
    });
}

});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
console.log(`Server running on port ${PORT}`);
});