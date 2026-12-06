import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Patient = sequelize.define(
    "Patient",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        fullName: {
            type: DataTypes.STRING(120),
            allowNull: false,
            field: "full_name",
        },
        email: {
            type: DataTypes.STRING(160),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            },
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        dateOfBirth: {
            type: DataTypes.DATEONLY,
            allowNull: true,
            field: "date_of_birth",
        },
        passwordHash: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: "password_hash",
        },
    },
    {
        tableName: "patients",
        timestamps: true,
        underscored: true,
    }
);

export default Patient;