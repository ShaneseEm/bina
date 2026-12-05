import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { assistantApi } from "./server/assistant";
import { alertApi } from "./server/alert";
import { askApi } from "./server/ask";

const SERVER_KEYS = [
  "ANTHROPIC_API_KEY",
  "TWILIO_ACCOUNT_SID",
  "TWILIO_AUTH_TOKEN",
  "TWILIO_FROM",
  "ALERT_TO_POLICE",
  "ALERT_TO_AMBULANCE",
  "ALERT_TO_FIRE",
  "ALERT_ALLOW_TRUSTED",
];

export default defineConfig(({ mode }) => {
  // Server-only secrets from .env (no VITE_ prefix => never bundled into the browser).
  const env = loadEnv(mode, process.cwd(), "");
  for (const k of SERVER_KEYS) if (env[k] && !process.env[k]) process.env[k] = env[k];
  return {
    plugins: [react(), tailwindcss(), assistantApi(), alertApi(), askApi()],
  };
});
