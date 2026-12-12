// Loaded before the app with `node --import ./instrument.js server.js`.
// Sentry is optional: without SENTRY_DSN nothing is sent anywhere.
import * as Sentry from "@sentry/node";

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || "development",
    tracesSampleRate: 1.0,
  });
}
