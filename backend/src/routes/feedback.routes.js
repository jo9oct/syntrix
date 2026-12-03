import { Router } from "express";
import Joi from "joi";
import { createFeedback } from "../controllers/feedback.controller.js";
import { protect, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validation.middleware.js";

const router = Router();

const feedbackSchema = Joi.object({
  category: Joi.string().valid("Suggestion", "Bug report", "Other").required(),
  message: Joi.string().trim().min(1).max(2000).required(),
  page: Joi.string().trim().max(512).allow("").default(""),
});

router.post(
  "/",
  protect,
  authorize(
    "client_owner",
    "client_member",
    "security_engineer",
    "developer",
    "malware_analyst",
  ),
  validate(feedbackSchema),
  createFeedback,
);

export default router;
