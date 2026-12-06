import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Patient } from "../models/index.js";

const signToken = (patientId, email) =>
    jwt.sign({ sub: patientId, email }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });

export const signupPatient = async (req, res) => {
    try {
        const { fullName, email, password, phone, dateOfBirth } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "fullName, email, and password are required.",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existing = await Patient.findOne({
            where: { email: normalizedEmail },
            attributes: ["id"],
        });

        if (existing) {
            return res.status(409).json({
                message: "A patient account with this email already exists.",
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const patient = await Patient.create({
            fullName: fullName.trim(),
            email: normalizedEmail,
            phone: phone?.trim() || null,
            dateOfBirth: dateOfBirth || null,
            passwordHash,
        });

        const token = signToken(patient.id, patient.email);

        return res.status(201).json({
            message: "Patient registered successfully.",
            token,
            patient: {
                id: patient.id,
                fullName: patient.fullName,
                email: patient.email,
                phone: patient.phone,
                dateOfBirth: patient.dateOfBirth,
            },
        });
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                message: "A patient account with this email already exists.",
            });
        }
        console.error("Signup error:", error);
        return res.status(500).json({ message: "Internal server error." });
    }
};

export const loginPatient = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "email and password are required.",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const patient = await Patient.findOne({
            where: { email: normalizedEmail },
        });

        if (!patient) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const isMatch = await bcrypt.compare(password, patient.passwordHash);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const token = signToken(patient.id, patient.email);

        return res.status(200).json({
            message: "Login successful.",
            token,
            patient: {
                id: patient.id,
                fullName: patient.fullName,
                email: patient.email,
                phone: patient.phone,
                dateOfBirth: patient.dateOfBirth,
            },
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ message: "Internal server error." });
    }
};

export const getCurrentPatient = async (req, res) => {
    try {
        const patient = await Patient.findByPk(req.patient.sub, {
            attributes: ["id", "fullName", "email", "phone", "dateOfBirth", "createdAt"],
        });

        if (!patient) {
            return res.status(404).json({ message: "Patient not found." });
        }

        return res.status(200).json({ patient });
    } catch (error) {
        console.error("Profile error:", error);
        return res.status(500).json({ message: "Internal server error." });
    }
};