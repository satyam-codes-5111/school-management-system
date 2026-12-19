import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDist = path.join(__dirname, "../frontend/dist");

const API_PROXY_TARGET = (
  process.env.API_PROXY_TARGET ||
  "https://school-management-system-1-2u12.onrender.com"
).replace(/\/+$/, "");

const API_PROXY_TIMEOUT_MS = Number(process.env.API_PROXY_TIMEOUT_MS) || 65000;

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

const SKIP_REQUEST_HEADERS = new Set([
  ...HOP_BY_HOP_HEADERS,
  "host",
  "content-length",
  "origin",
  "referer",
  "accept-encoding",
]);

const SKIP_RESPONSE_HEADERS = new Set([
  ...HOP_BY_HOP_HEADERS,
  "content-encoding",
  "content-length",
]);

const app = express();

// ========================================
// SERVER-SIDE /api PROXY TO RENDER BACKEND
// ========================================
// Do NOT mount express.json() before this middleware so raw request bodies
// (JSON, form-data, multipart, etc.) are forwarded byte-for-byte.
app.use("/api", async (req, res) => {
  const targetUrl = `${API_PROXY_TARGET}${req.originalUrl}`;
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, API_PROXY_TIMEOUT_MS);

  const onClientClose = () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  };
  res.on("close", onClientClose);

  try {
    const forwardHeaders = new Headers();

    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined) continue;
      const lower = key.toLowerCase();
      if (SKIP_REQUEST_HEADERS.has(lower)) continue;

      if (Array.isArray(value)) {
        for (const item of value) {
          forwardHeaders.append(key, item);
        }
      } else {
        forwardHeaders.set(key, value);
      }
    }

    if (req.headers.host) {
      forwardHeaders.set("x-forwarded-host", req.headers.host);
    }
    forwardHeaders.set("x-forwarded-proto", req.protocol || "https");

    const method = req.method.toUpperCase();
    let body;

    if (method !== "GET" && method !== "HEAD") {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(chunk);
      }
      if (chunks.length > 0) {
        body = Buffer.concat(chunks);
      }
    }

    const upstreamRes = await fetch(targetUrl, {
      method,
      headers: forwardHeaders,
      body,
      signal: controller.signal,
      redirect: "manual",
    });

    const contentType = upstreamRes.headers.get("content-type") || "";

    // If Render returns a non-JSON gateway/cold-start error page (502/503/504),
    // return structured JSON so the frontend displays a clear error message.
    if (
      upstreamRes.status >= 502 &&
      upstreamRes.status <= 504 &&
      !contentType.includes("application/json")
    ) {
      return res.status(upstreamRes.status).json({
        success: false,
        message:
          "The backend server is currently waking up or temporarily unavailable. Please try again in a moment.",
      });
    }

    res.status(upstreamRes.status);

    upstreamRes.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (SKIP_RESPONSE_HEADERS.has(lower) || lower === "set-cookie") return;
      res.setHeader(key, value);
    });

    if (typeof upstreamRes.headers.getSetCookie === "function") {
      const cookies = upstreamRes.headers.getSetCookie();
      if (cookies.length > 0) {
        res.setHeader("set-cookie", cookies);
      }
    }

    if (
      method === "HEAD" ||
      upstreamRes.status === 204 ||
      upstreamRes.status === 205 ||
      upstreamRes.status === 304
    ) {
      return res.end();
    }

    const responseBuffer = Buffer.from(await upstreamRes.arrayBuffer());
    return res.send(responseBuffer);
  } catch (error) {
    if (res.headersSent) {
      return res.end();
    }

    if (timedOut) {
      console.error(
        `[API Proxy Timeout] ${req.method} ${req.originalUrl} timed out after ${API_PROXY_TIMEOUT_MS}ms`,
      );
      return res.status(504).json({
        success: false,
        message:
          "The backend server took too long to respond (it may be waking up from a cold start). Please try again in a moment.",
      });
    }

    if (error?.name === "AbortError") {
      return res.end();
    }

    console.error(
      `[API Proxy Error] ${req.method} ${req.originalUrl}:`,
      error?.message || error,
    );
    return res.status(502).json({
      success: false,
      message: "Unable to reach the backend server. Please try again shortly.",
    });
  } finally {
    clearTimeout(timeoutId);
    res.removeListener("close", onClientClose);
  }
});

// ========================================
// FRONTEND STATIC & SPA FALLBACK
// ========================================

app.use(express.static(frontendDist));

app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api")) {
    return res.sendFile(path.join(frontendDist, "index.html"));
  }
  next();
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// ========================================
// SERVER
// ========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
  console.log(`Proxying /api/* requests to ${API_PROXY_TARGET}`);
});
