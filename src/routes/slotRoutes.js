import { Router } from "express";
import {
    bookSlot, listSlots, removeSlot, cancelAllSlots,
    cancelSlot, getMyBookedSlots
} from "../controllers/slotController.js";
import { authenticatePatient } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", listSlots);
router.get("/my-bookings", authenticatePatient, getMyBookedSlots);
router.post("/cancel-all", cancelAllSlots);
router.post("/:id/book", authenticatePatient, bookSlot);
router.post("/:id/cancel", authenticatePatient, cancelSlot);
router.delete("/:id", authenticatePatient, removeSlot);

export default router;