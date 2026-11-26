const express = require("express");
const cors    = require("cors");
const connectDB   = require("./config/dbConfig");
const errorHandle = require("./middleware/errorHandle");
require("dotenv").config();

const PORT = process.env.PORT || 5000;
const app  = express();

// DB connection
connectDB();

// CORS — allow Vite dev server, configured FRONTEND_URL(s), and Vercel deployments
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((u) => {
      try {
        return u.trim() ? new URL(u.trim()).origin : null;
      } catch {
        return u.trim().replace(/\/+$/, "") || null;
      }
    })
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        /^https:\/\/sound-forge-ai[a-z0-9-]*\.vercel\.app$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/", (req, res) => {
  res.json({ msg: "WELCOME TO SONG MAKER APP", status: "ok" });
});

// Routes
app.use("/api/auth",  require("./routes/authRoutes"));
app.use("/api/user",  require("./routes/userRoutes"));
app.use("/api/music", require("./routes/musicRoutes"));
app.use("/api/songs", require("./routes/songRoutes"));
app.use("/api/lyrics",require("./routes/lyricsRoutes"));
app.use("/api/test",  require("./routes/testRoutes"));

// Global error handler
app.use(errorHandle);

app.listen(PORT, () => {
  console.log(`SERVER IS RUNNING AT PORT: ${PORT}`);
});
