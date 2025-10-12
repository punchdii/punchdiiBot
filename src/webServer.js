const express = require("express");
const app = express();

// Basic endpoint - exactly like your example
app.get("/", (req, res) => res.send("Bot is ONLINE"));

//TODO: Add additional endpoints

app.get("/health", (req, res) => {
    res.send("200");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Web server running on port ${PORT}`);
    console.log(`Visit: http://localhost:${PORT}/`);
});

