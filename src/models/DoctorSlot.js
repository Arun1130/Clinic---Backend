import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Patient from "./Patient.js";

const DoctorSlot = sequelize.define(
    "DoctorSlot",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        doctorName: {
            type: DataTypes.STRING(120),
            allowNull: false,
            field: "doctor_name",
        },
        specialization: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        slotDate: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            field: "slot_date",
        },
        startTime: {
            type: DataTypes.STRING(10), // e.g., "09:30"
            allowNull: false,
            field: "start_time",
        },
        endTime: {
            type: DataTypes.STRING(10), // e.g., "10:00"
            allowNull: false,
            field: "end_time",
        },
        status: {
            type: DataTypes.ENUM("available", "pending", "booked"),
            allowNull: false,
            defaultValue: "available",
        },
        patientId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: "patient_id",
            references: {
                model: Patient,
                key: "id",
            },
        },
    },
    {
        tableName: "doctor_slots",
        timestamps: true,
        underscored: true,
        indexes: [
            {
                unique: true,
                fields: ["doctor_name", "slot_date", "start_time"],
            },
            {
                fields: ["status"],
            },
        ],
    }
);

export default DoctorSlot;