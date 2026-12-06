import { Op, Transaction } from "sequelize";
import { DoctorSlot, sequelize } from "../models/index.js";

export const bookSlot = async (req, res) => {
    const slotId = Number(req.params.id);
    const patientId = req.patient?.sub;

    if (!Number.isInteger(slotId) || slotId <= 0) {
        return res.status(400).json({ message: "Valid slot id is required." });
    }

    const transaction = await sequelize.transaction({
        isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED,
    });

    try {
        const slot = await DoctorSlot.findByPk(slotId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!slot) {
            await transaction.rollback();
            return res.status(404).json({ message: "Slot not found." });
        }

        if (slot.status !== "available" || slot.patientId !== null) {
            await transaction.rollback();
            return res.status(409).json({
                message: "This slot is already booked or pending and cannot be reserved.",
                currentStatus: slot.status,
            });
        }

        slot.status = "booked";
        slot.patientId = patientId;
        await slot.save({ transaction });

        await transaction.commit();

        return res.status(200).json({
            message: "Slot booked successfully.",
            slot,
        });
    } catch (error) {
        await transaction.rollback();
        console.error("Book slot error:", error);
        return res.status(500).json({ message: "Failed to book slot." });
    }
};

export const listSlots = async (req, res) => {
    try {
        const { status } = req.query;
        const allowedStatuses = ["available", "booked"];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status filter. Use 'available' or 'pending'.",
            });
        }

        const whereClause = status
            ? { status }
            : { status: { [Op.in]: allowedStatuses } };

        const slots = await DoctorSlot.findAll({
            where: whereClause,
            order: [
                ["slotDate", "ASC"],
                ["startTime", "ASC"],
            ],
        });

        return res.status(200).json({
            count: slots.length,
            slots,
        });
    } catch (error) {
        console.error("List slots error:", error);
        return res.status(500).json({ message: "Failed to fetch slots." });
    }
};

export const removeSlot = async (req, res) => {
    const slotId = Number(req.params.id);

    if (!Number.isInteger(slotId) || slotId <= 0) {
        return res.status(400).json({ message: "Valid slot id is required." });
    }

    try {
        const deletedCount = await DoctorSlot.destroy({
            where: { id: slotId },
        });

        if (deletedCount === 0) {
            return res.status(404).json({ message: "Slot not found." });
        }

        return res.status(200).json({
            message: "Slot removed successfully.",
            deletedSlotId: slotId,
        });
    } catch (error) {
        console.error("Remove slot error:", error);
        return res.status(500).json({ message: "Failed to remove slot." });
    }
};

export const cancelSlot = async (req, res) => {
    const slotId = Number(req.params.id);
    const patientId = req.patient?.sub;

    if (!Number.isInteger(slotId) || slotId <= 0) {
        return res.status(400).json({ message: "Valid slot id is required." });
    }

    const transaction = await sequelize.transaction({
        isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED,
    });

    try {
        const slot = await DoctorSlot.findByPk(slotId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!slot) {
            await transaction.rollback();
            return res.status(404).json({ message: "Slot not found." });
        }

        if (slot.patientId !== patientId) {
            await transaction.rollback();
            return res.status(403).json({
                message: "You can only cancel a slot booked by your account.",
            });
        }

        slot.status = "available";
        slot.patientId = null;
        await slot.save({ transaction });

        await transaction.commit();

        return res.status(200).json({
            message: "Slot cancelled successfully.",
            slot,
        });
    } catch (error) {
        await transaction.rollback();
        console.error("Cancel slot error:", error);
        return res.status(500).json({ message: "Failed to cancel slot." });
    }
};

export const cancelAllSlots = async (req, res) => {
    const transaction = await sequelize.transaction({
        isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED,
    });

    try {
        const [affectedCount] = await DoctorSlot.update(
            {
                status: "available",
                patientId: null,
            },
            {
                where: {
                    [Op.or]: [
                        { status: { [Op.ne]: "available" } },
                        { patientId: { [Op.ne]: null } },
                    ],
                },
                transaction,
            }
        );

        await transaction.commit();

        return res.status(200).json({
            message: "All booked/pending slots cancelled.",
            cancelledCount: affectedCount,
        });
    } catch (error) {
        await transaction.rollback();
        console.error("Cancel all slots error:", error);
        return res.status(500).json({ message: "Failed to cancel all slots." });
    }
};

export const getMyBookedSlots = async (req, res) => {
    try {
        const patientId = req.patient?.sub;

        const slots = await DoctorSlot.findAll({
            where: {
                patientId,
                status: "booked",
            },
            order: [
                ["slotDate", "ASC"],
                ["startTime", "ASC"],
            ],
        });

        return res.status(200).json({
            count: slots.length,
            slots,
        });
    } catch (error) {
        console.error("Get my booked slots error:", error);
        return res.status(500).json({ message: "Failed to fetch booked slots." });
    }
};