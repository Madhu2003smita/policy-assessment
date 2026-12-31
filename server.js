const { startCpuMonitor } = require("./src/services/cpuMonitor");
const { startScheduler } = require("./src/services/schedulerService");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./src/config/db");
const uploadRoutes = require("./src/routes/uploadRoutes");
const policyRoutes = require("./src/routes/policyRoutes");
const scheduledMessageRoutes = require("./src/routes/scheduledMessageRoutes");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/upload", uploadRoutes);
app.use("/api/policies", policyRoutes);
app.use("/api/service", scheduledMessageRoutes);
app.use("/api/post-service", scheduledMessageRoutes);
app.use("/api/messages", scheduledMessageRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Policy Assessment API is running",
  });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "File exceeds the 25 MB upload limit",
    });
  }
  return res.status(400).json({
    success: false,
    message: error.message || "Request failed",
  });
});

const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    startCpuMonitor();
    startScheduler();
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;