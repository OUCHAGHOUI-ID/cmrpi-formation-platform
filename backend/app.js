const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const { pool } = require("./config/db");

// Routes
const authRoutes = require("./routes/auth.routes");
const categoryRoutes = require("./routes/category.routes");
const formationRoutes = require("./routes/formation.routes");
const sessionRoutes = require("./routes/session.routes");
const registrationRoutes = require("./routes/registration.routes");
const paymentRoutes = require("./routes/payment.routes");
const certificateRoutes = require("./routes/certificate.routes");
const documentRoutes = require("./routes/document.routes");
const notificationRoutes = require("./routes/notification.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const userRoutes = require("./routes/user.routes");
const profileRoutes = require("./routes/profile.routes");

const app = express();

/* ===========================
   Middlewares
=========================== */

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(cors());
app.use(morgan("dev"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/* ===========================
   Routes API
=========================== */

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Bienvenue sur l'API CMRPI",
  });
});

/*
==============================
 Authentication
==============================
*/
app.use("/api/auth", authRoutes);

/*
==============================
 Categories
==============================
*/
app.use("/api/categories", categoryRoutes);

/*
==============================
 Formations
==============================
*/
app.use("/api/formations", formationRoutes);

/*
==============================
 Sessions
==============================
*/
app.use("/api/sessions", sessionRoutes);

/*
==============================
 Registrations
==============================
*/
app.use("/api/registrations", registrationRoutes);

/*
==============================
 Payments
==============================
*/
app.use("/api/payments", paymentRoutes);

/*
==============================
 Certificates
==============================
*/
app.use("/api/certificates", certificateRoutes);

/*
==============================
 Documents
==============================
*/
app.use("/api/documents", documentRoutes);

/*
==============================
 Notifications
==============================
*/
app.use("/api/notifications", notificationRoutes);

/*
==============================
 Users
==============================
*/
app.use("/api/users", userRoutes);

/*
==============================
 Profile
==============================
*/
app.use("/api/profile", profileRoutes);

/*
==============================
 Dashboard
==============================
*/
app.use("/api/dashboard", dashboardRoutes);

/*
==============================
 Health Check
==============================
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

/*
==============================
 Route introuvable
==============================
*/
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route introuvable.",
  });
});

module.exports = app;