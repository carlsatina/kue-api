// Error reporting to GlitchTip (Sentry-protocol compatible).
//
// Loaded with `node --import ./src/instrument.js` so the SDK is initialised
// before Express is imported — that is what lets it hook HTTP requests and
// keep per-request context (user, workspace) isolated. With no
// SENTRY_DSN set, this file does nothing.
import "dotenv/config";
import * as Sentry from "@sentry/node";
import { scrubUrl } from "./lib/scrubUrl.js";

const dsn = process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || "development",
    release: process.env.SENTRY_RELEASE || undefined,
    // GlitchTip supports transactions, but they cost quota; opt in via env.
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE) || 0,
    sendDefaultPii: false,
    beforeSend(event) {
      const req = event.request;
      if (req) {
        // Bodies carry passwords and player details; headers carry the JWT.
        delete req.data;
        delete req.cookies;
        if (req.headers) {
          delete req.headers.authorization;
          delete req.headers.Authorization;
          delete req.headers.cookie;
        }
        if (req.url) req.url = scrubUrl(req.url);
        if (req.query_string) req.query_string = "[redacted]";
      }
      if (event.transaction) event.transaction = scrubUrl(event.transaction);
      return event;
    },
    beforeBreadcrumb(crumb) {
      if (crumb.data?.url) crumb.data.url = scrubUrl(crumb.data.url);
      return crumb;
    }
  });
}
