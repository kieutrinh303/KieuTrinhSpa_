// src/routes/review.routes.ts
import { Router } from "express";
import {
  createReview,
  getReviews,
  getReviewById,
  getReviewByBooking,
  getMyReviews,
  updateReview,
  deleteReview,
} from "../controllers/review.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

// Public routes
router.get("/", getReviews); // Query params: ?serviceId=&customerId=&page=&limit=
router.get("/:id", getReviewById);
router.get("/booking/:bookingId", getReviewByBooking);

// Protected routes - cần đăng nhập
router.use(authenticate);
router.post("/", createReview);
router.get("/my-reviews", getMyReviews);
router.put("/:id", updateReview);
router.delete("/:id", deleteReview);

// Admin routes
router.delete("/:id/admin", authorize("ADMIN"), deleteReview);

export default router;