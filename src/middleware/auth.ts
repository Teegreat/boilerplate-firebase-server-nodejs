import type { NextFunction, Request, Response } from "express";
import { auth } from "../config/firebase.js";
import type { IncomingHttpHeaders } from "http";

export interface AuthedRequest extends Request {
  uid?: string;
  headers: IncomingHttpHeaders;
}

export async function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token)
    return res.status(401).json({ error: "Unauthorized: Missing token" });
  try {
    const decoded = await auth.verifyIdToken(token);
    req.uid = decoded.uid;
    next();
  } catch (error) {
    res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
}
