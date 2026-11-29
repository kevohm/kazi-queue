import express from "express";
import authController from "../controllers/auth.controller.js";

const router = express.Router();

router.get("/login", authController.showLogin);
router.post("/login", authController.login);

router.get("/signup", authController.showSignup);
router.post("/signup", authController.signup);

router.post("/logout", authController.logout);

export default router;
