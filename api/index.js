// Vercel's entry point for the backend. Every file in /api becomes a "serverless function":
// Vercel starts it when a request arrives and may run several copies at once.
// vercel.json sends every /api/... request here, and our normal Express app handles it.
// (Locally, server/src/index.js starts the same app with app.listen instead.)
import { createApp } from "../server/src/app.js";

export default createApp();
