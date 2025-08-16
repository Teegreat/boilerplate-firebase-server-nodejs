import express from "express";
import type { Response } from "express";
import { z } from "zod";
import { db } from "../config/firebase.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";

const router = express.Router();
const bodySchema = z.object({
  mealId: z.string().min(1),
  title: z.string().min(1),
  image: z.string().min(1),
});
const paramSchema = z.object({ mealId: z.string().min(1) });
const uidParamSchema = z.object({ uid: z.string().min(1) });

// get all favs
router.get(
  "/favorites/:uid",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const uid = req.uid!;
    try {
      const { uid: targetUid } = uidParamSchema.parse(req.params);
      if (uid !== targetUid) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You are not allowed to access this resource",
        });
      }
      const snap = await db
        .collection("users")
        .doc(uid)
        .collection("favorites")
        .get();
      const ids = snap.docs.map((d) => d.id);
      res.json({ success: true, message: "Favourites fetched", data: ids });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to fetch favourites",
        error: error,
      });
    }
  }
);

// add fav
router.post(
  "/favorites",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const uid = req.uid!;
    try {
      const { mealId, title, image } = bodySchema.parse(req.body);
      await db
        .collection("users")
        .doc(uid)
        .collection("favorites")
        .doc(mealId)
        .set(
          {
            createdAt: new Date().toISOString(),
            title,
            image,
          },
          { merge: true }
        );
      res.status(201).json({ success: true, message: "Favourite added" });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to add favourite",
        error: error,
      });
    }
  }
);

// delete fav
router.delete(
  "/favorites/:mealId",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const uid = req.uid!;
    try {
      const { mealId } = paramSchema.parse(req.params);
      await db
        .collection("users")
        .doc(uid)
        .collection("favorites")
        .doc(mealId)
        .delete();
      res.json({ success: true, message: "Favourite removed" });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to remove favourite",
        error: error,
      });
    }
  }
);

export default router;
