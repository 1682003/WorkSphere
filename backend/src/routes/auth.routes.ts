import { Router } from "express";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/me", authenticate, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export default router;
