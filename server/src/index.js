import { createApp } from "./app.js";

// API_PORT locally (PORT is often set by other tools); hosting platforms usually set PORT in production.
const port =
  Number(process.env.API_PORT) || (process.env.NODE_ENV === "production" && Number(process.env.PORT)) || 4000;

createApp().listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
