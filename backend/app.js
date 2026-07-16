const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const { pool } = require("./config/db");
const authRoutes = require("./routes/auth.routes");
const categoryRoutes = require("./routes/category.routes");

const app = express();

/* ===========================
   Middlewares
=========================== */

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

/* ===========================
   Routes
=========================== */

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Bienvenue sur l'API CMRPI",
  });
});

/*
 Auth Routes
*/
app.use("/api/auth", authRoutes);

/*
 Category Routes
*/
app.use("/api/categories", categoryRoutes);

/*
 Health Check
*/
app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.status(200).json({
      success: true,
      status: "OK",
      database: "Connected",
      serverTime: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: "ERROR",
      database: "Disconnected",
      error: error.message,
    });
  }
});

/* ===========================
   404
=========================== */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route introuvable.",
  });
});

module.exports = app;