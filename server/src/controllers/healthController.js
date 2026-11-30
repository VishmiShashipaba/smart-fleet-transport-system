import mongoose from "mongoose";

const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];

// GET /api/health - quick check that the API and the database are alive
export const getHealth = (req, res) => {
  res.json({
    success: true,
    status: "ok",
    database: dbStates[mongoose.connection.readyState] || "unknown",
    uptimeSeconds: Math.round(process.uptime()),
    time: new Date().toISOString(),
  });
};
