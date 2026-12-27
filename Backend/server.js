import crypto from "crypto";
import express from "express";
import cors from "cors";
import "dotenv/config";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 4000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataFolder = path.join(__dirname, "data");
const usersFile = path.join(dataFolder, "users.json");
const inquiriesFile = path.join(dataFolder, "inquiries.json");

if (!process.env.JWT_SECRET) {
    throw new Error("Please add JWT_SECRET to your .env file");
}

app.use(cors());
app.use(express.json({ limit: "20kb" }));

async function prepareDatabase() {
    await fs.mkdir(dataFolder, { recursive: true });

    for (const file of [usersFile, inquiriesFile]) {
        try {
            await fs.access(file);
        } catch {
            await fs.writeFile(file, "[]");
        }
    }
}

async function readData(file) {
    const content = await fs.readFile(file, "utf8");
    return JSON.parse(content);
}

async function saveData(file, data) {
    await fs.writeFile(file, JSON.stringify(data, null, 2));
}

// Test route
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "WinterAid backend is running!"
    });
});

// SIGNUP API
app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields."
            });
        }

        if (name.trim().length < 2 || name.length > 80) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid name."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email."
            });
        }

        if (password.length < 8 || password.length > 72) {
            return res.status(400).json({
                success: false,
                message: "Password must be 8 to 72 characters."
            });
        }

        const users = await readData(usersFile);

        const existingUser = users.find(
            user => user.email === cleanEmail
        );

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = {
            userId: crypto.randomUUID(),
            name: name.trim(),
            email: cleanEmail,
            password: hashedPassword,
            role: "donor",
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        await saveData(usersFile, users);

        const token = jwt.sign(
            {
                userId: newUser.userId,
                role: newUser.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.status(201).json({
            success: true,
            message: "Account created successfully!",
            token,
            user: {
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error("Signup error:", error);
        res.status(500).json({
            success: false,
            message: "Something went wrong during signup."
        });
    }
});

// LOGIN API
app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Enter email and password."
            });
        }

        const users = await readData(usersFile);

        const user = users.find(
            item => item.email === email.trim().toLowerCase()
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                userId: user.userId,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({
            success: false,
            message: "Something went wrong during login."
        });
    }
});

// CONTACT / INQUIRY API
app.post("/api/inquiries", async (req, res) => {
    try {
        const {
            name,
            email,
            topic,
            location,
            message
        } = req.body;

        if (!name?.trim() || !email?.trim() || !message?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name, email and message are required."
            });
        }

        if (name.length > 80 || email.length > 254 ||
            message.length > 2000 || location?.length > 150) {
            return res.status(400).json({
                success: false,
                message: "One or more fields are too long."
            });
        }

        const inquiries = await readData(inquiriesFile);

        inquiries.push({
            inquiryId: crypto.randomUUID(),
            name: name.trim(),
            email: email.trim().toLowerCase(),
            topic: String(topic || "General question").slice(0, 100),
            location: String(location || "").slice(0, 150),
            message: message.trim(),
            createdAt: new Date().toISOString()
        });

        await saveData(inquiriesFile, inquiries);

        res.status(201).json({
            success: true,
            message: "Your message has been received!"
        });

    } catch (error) {
        console.error("Inquiry error:", error);
        res.status(500).json({
            success: false,
            message: "Could not send your message."
        });
    }
});

prepareDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`WinterAid server running on port ${PORT}`);
    });
}).catch(error => {
    console.error("Could not start server:", error);
});
