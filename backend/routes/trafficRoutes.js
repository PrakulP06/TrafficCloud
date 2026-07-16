import express from "express";
import {
  createTraffic,
  getTraffic,
  deleteTraffic,
  updateTraffic,
  resolveTraffic,
} from "../controllers/trafficController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

/* GET ALL */
router.get("/", getTraffic);

/* CREATE */
router.post("/", authMiddleware, roleMiddleware(["admin", "authority"]), createTraffic);

/* UPDATE GENERAL FIELDS */
router.put("/:id", authMiddleware, roleMiddleware(["admin", "authority"]), updateTraffic);

/* RESOLVE ROUTE */
router.put("/resolve/:id", authMiddleware, roleMiddleware(["admin", "authority"]), resolveTraffic);

/* DELETE */
router.delete("/:id", authMiddleware, roleMiddleware(["admin"]), deleteTraffic);

export default router;