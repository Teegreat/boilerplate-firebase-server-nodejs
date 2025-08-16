import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import favorites from "./routes/favourites.js";

const app = express();

app.use(cors());

app.use(helmet());
app.use(compression());
app.use(express.json());
app.use(morgan("combined"));
app.use(rateLimit({ windowMs: 60_000, max: 120 }));

app.use("/api", favorites);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

const port = Number(process.env.PORT || 8080);
app.listen(port, () => console.log(`Server running on :${port}`));
