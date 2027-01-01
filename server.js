const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: "https://uknajeebuk-hue.github.io"
}));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("YouChatAi Server is running!");
});

app.post("/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-6.3-astra",
        instructions: "You are YouChatAi. Answer clearly and politely in Pashto, Dari, or English, matching the user's language.",
        input: message
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({ error: "AI service error" });
    }

    res.json({ reply: data.output_text });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("YouChatAi server is running");
});
