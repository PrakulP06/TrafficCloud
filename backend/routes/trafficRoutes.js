import express from "express";

import {
  createTraffic,
  getTraffic,
  deleteTraffic,
} from "../controllers/trafficController.js";

import authMiddleware from "../middleware/authMiddleware.js";

import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", getTraffic);

router.post(
  "/",
  authMiddleware,
  roleMiddleware(["admin", "authority"]),
  createTraffic
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(["admin"]),
  deleteTraffic
);

export default router;