import { Router } from "express";
import {
    getCurrentPatient,
    loginPatient,
    signupPatient,
} from "../controllers/authController.js";
import { authenticatePatient } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/signup", signupPatient);
router.post("/login", loginPatient);
router.get("/me", authenticatePatient, getCurrentPatient);

export default router;