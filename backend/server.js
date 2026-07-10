require("dotenv").config();

const app = require("./app");
const { connectDB } = require("./config/db");

const PORT = process.env.PORT || 5000;

async function startServer() {
  console.log("==================================");
  console.log("🚀 Démarrage du serveur...");
  console.log("==================================");

  console.log("DB_HOST :", process.env.DB_HOST);
  console.log("DB_PORT :", process.env.DB_PORT);
  console.log("DB_NAME :", process.env.DB_NAME);
  console.log("DB_USER :", process.env.DB_USER);

  const connected = await connectDB();

  if (!connected) {
    console.log("❌ Impossible de démarrer le serveur.");
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log("----------------------------------");
    console.log(`✅ API lancée sur http://localhost:${PORT}`);
    console.log("----------------------------------");
  });
}

startServer();