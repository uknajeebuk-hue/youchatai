const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: "https://uknajeebuk-hue.github.io"
}));

app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.send("YouChatAi Server is running!");
});

app.post("/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "API key is not configured."
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-6.3-astra",
          instructions:
            "You are YouChatAi, a helpful multilingual assistant. Reply in Pashto, Dari, or English according to the user's language. Be clear, polite, and helpful.",
          input: message
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenAI error:", response.status, data.error?.message);
      return res.status(500).json({
        error: "AI service error."
      });
    }

    const reply = (data.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    res.json({
      reply: reply || "No response received."
    });

  } catch (error) {
    console.error("Server error:", error.message);

    res.status(500).json({
      error: "Server error."
    });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("YouChatAi server is running");
}); 
