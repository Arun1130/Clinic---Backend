import dotenv from "dotenv";
import { initDatabase, DoctorSlot, sequelize } from "../models/index.js";

dotenv.config();

const sampleSlots = [
    {
        doctorName: "Dr. Meera Sundaram",
        specialization: "General Physician",
        slotDate: "2026-12-07",
        startTime: "09:00",
        endTime: "09:30",
        status: "available",
        patientId: null,
    },
    {
        doctorName: "Dr. Meera Sundaram",
        specialization: "General Physician",
        slotDate: "2026-12-07",
        startTime: "09:30",
        endTime: "10:00",
        status: "available",
        patientId: null,
    },
    {
        doctorName: "Dr. Meera Sundaram",
        specialization: "General Physician",
        slotDate: "2026-12-07",
        startTime: "10:00",
        endTime: "10:30",
        status: "available",
        patientId: null,
    },
    {
        doctorName: "Dr. Arvind Krishnan",
        specialization: "Cardiologist",
        slotDate: "2026-12-07",
        startTime: "11:00",
        endTime: "11:30",
        status: "available",
        patientId: null,
    },
    {
        doctorName: "Dr. Arvind Krishnan",
        specialization: "Cardiologist",
        slotDate: "2026-12-07",
        startTime: "11:30",
        endTime: "12:00",
        status: "available",
        patientId: null,
    },
    {
        doctorName: "Dr. Kavitha Nair",
        specialization: "Dermatologist",
        slotDate: "2026-12-08",
        startTime: "15:00",
        endTime: "15:30",
        status: "available",
        patientId: null,
    },
];

const seedSlots = async () => {
    try {
        await initDatabase();

        for (const slot of sampleSlots) {
            await DoctorSlot.findOrCreate({
                where: {
                    doctorName: slot.doctorName,
                    slotDate: slot.slotDate,
                    startTime: slot.startTime,
                },
                defaults: slot,
            });
        }

        console.log("Doctor slots seeded successfully.");
    } catch (error) {
        console.error("Failed to seed doctor slots:", error);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
};

seedSlots();