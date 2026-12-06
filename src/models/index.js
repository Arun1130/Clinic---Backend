import sequelize from "../config/db.js";
import Patient from "./Patient.js";
import DoctorSlot from "./DoctorSlot.js";

Patient.hasMany(DoctorSlot, { foreignKey: "patientId", as: "slots" });
DoctorSlot.belongsTo(Patient, { foreignKey: "patientId", as: "patient" });

const initDatabase = async () => {
    await sequelize.authenticate();
    await sequelize.sync();
};

export { sequelize, Patient, DoctorSlot, initDatabase };