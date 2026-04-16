require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const port = 3000;

// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/upload', express.static('upload'));

// ✅ Routes
app.use("/api/course", require("./routes/courseRoutes"));
app.use("/api/category", require('./routes/categoryRoutes'));
app.use('/api/user', require('./routes/userRoute'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/order', require('./routes/orderRoutes'));

// ✅ Model
const Course = require('./models/courseModel');

// ✅ Hugging Face Config
const HF_API_KEY = process.env.HF_API_KEY;
const HF_API_URL = "https://api-inference.huggingface.co/models/google/flan-t5-base";


// 🔥 AI CHAT ROUTE
app.post('/api/chat', async (req, res) => {
    try {
        let userMessage = req.body.message;

        if (!userMessage) {
            return res.json({ reply: "Please enter a message." });
        }

        // 📚 Fetch courses
        const courses = await Course.find().limit(5);
        const courseList = courses.map(c => c.title).join(", ");

        const lowerMsg = userMessage.toLowerCase();

        // 🔥 HYBRID LOGIC (SMART + AI)

        // 👉 Price = direct (fast response)
        if (lowerMsg.includes("price")) {
            return res.json({
                reply: "💰 Our courses start from ₹999 and vary based on content and level."
            });
        }

        // 👉 Enrollment = direct
        if (lowerMsg.includes("enroll") || lowerMsg.includes("join")) {
            return res.json({
                reply: "📝 To enroll: Go to courses → select your course → click enroll → complete payment → start learning!"
            });
        }

        // 👉 Course query → DON'T return, send to AI with context
        if (lowerMsg.includes("course")) {
            userMessage = `User is asking about courses. Available courses: ${courseList}. Question: ${userMessage}`;
        }

        // 🧠 BETTER AI PROMPT (IMPORTANT)
        const prompt = `
You are a helpful and friendly assistant for GKG Learning platform.

Available courses:
${courseList}

Instructions:
- Answer in a natural, human-like way
- Give proper explanation (not just one line)
- Suggest courses if relevant
- Keep response clear and engaging

User: ${userMessage}
        `;

        console.log("API URL 👉", HF_API_URL);

        // 🚀 API CALL
        const response = await fetch(HF_API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${HF_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                inputs: prompt
            })
        });

        const text = await response.text();
        console.log("RAW RESPONSE 👉", text);

        let data;
        try {
            data = JSON.parse(text);
        } catch (err) {
            return res.json({
                reply: "⚠️ AI is temporarily unavailable. Please try again."
            });
        }

        // ✅ Extract reply
        let reply =
            data?.[0]?.generated_text ||
            data?.generated_text;

        // 🛑 Clean response (remove prompt echo if exists)
        if (reply && reply.includes("User:")) {
            reply = reply.split("User:")[0];
        }

        // 🛑 Final fallback
        if (!reply || reply.trim() === "") {
            reply = "🤖 I'm here to help! You can ask about courses, pricing, or enrollment.";
        }

        res.json({ reply });

    } catch (error) {
        console.error("FULL ERROR 👉", error);

        res.status(500).json({
            reply: "⚠️ Server error. Please try again later."
        });
    }
});

// ✅ Test route
app.get('/', (req, res) => res.send('Hello world'));


// ✅ DB + Server
mongoose.connect("mongodb://localhost:27017/gkg")
    .then(() => {
        console.log("MongoDB connected");

        app.listen(port, () => {
            console.log(`Server running on http://localhost:${port}`);
        });
    })
    .catch((err) => {
        console.log(err);
    });