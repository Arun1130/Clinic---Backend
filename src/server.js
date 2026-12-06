import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import slotRoutes from "./routes/slotRoutes.js";
import { initDatabase, sequelize } from "./models/index.js";
import cors from 'cors'

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cors('*'))

app.get("/health", async (_req, res) => {
    try {
        await sequelize.authenticate();
        res.status(200).json({ status: "ok", db: "connected" });
    } catch {
        res.status(500).json({ status: "error", db: "disconnected" });
    }
});

app.use("/api/patients/auth", authRoutes);
app.use("/api/slots", slotRoutes);

const startServer = async () => {
    try {
        await initDatabase();
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();