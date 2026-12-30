import "dotenv/config";


const NODE_ENV = process.env.NODE_ENV || "development";
const isProd = NODE_ENV === "production";
const isTest = NODE_ENV === "test";

const problems = [];
const warnings = [];

const clean = (value) => (typeof value === "string" ? value.trim() : "");


function read(name, { legacy } = {}) {
  const value = clean(process.env[name]);
  if (value) return value;

  if (legacy && clean(process.env[legacy])) {
    warnings.push(`${legacy} is deprecated - rename it to ${name}.`);
    return clean(process.env[legacy]);
  }
  return "";
}

function require_(name, value) {
  if (!value) problems.push(`${name} is required but is missing or empty.`);
  return value;
}


const port = Number(process.env.PORT) || 5001;
const mongoUri = require_("MONGO_URI", read("MONGO_URI"));

const jwtSecret = require_("JWT_SECRET_KEY", read("JWT_SECRET_KEY"));
if (jwtSecret && jwtSecret.length < 32) {
  const message = "JWT_SECRET_KEY should be at least 32 characters long.";
  if (isProd) problems.push(message);
  else warnings.push(message);
}


const streamApiKey = require_(
  "STREAM_API_KEY",
  read("STREAM_API_KEY", { legacy: "STEAM_API_KEY" })
);
const streamApiSecret = require_(
  "STREAM_API_SECRET",
  read("STREAM_API_SECRET", { legacy: "STEAM_API_SECRET" })
);

const resendApiKey = read("RESEND_API_KEY");
const mailFrom = read("MAIL_FROM");


const DEV_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
];

const clientOrigins = clean(process.env.CLIENT_URL)
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

for (const origin of clientOrigins) {
  let ok = false;
  try {
    ok = new URL(origin).origin === origin;
  } catch {
    ok = false;
  }
  if (!ok) {
    problems.push(
      "CLIENT_URL must be a comma-separated list of origins such as https://app.example.com (no path)."
    );
    break;
  }
}

if (isProd && clientOrigins.length === 0) {
  problems.push("CLIENT_URL is required in production (the public URL of the frontend).");
}

const allowedOrigins = [...new Set([...clientOrigins, ...(isProd ? [] : DEV_ORIGINS)])];


const sameSite = (clean(process.env.COOKIE_SAME_SITE) || "strict").toLowerCase();
if (!["strict", "lax", "none"].includes(sameSite)) {
  problems.push("COOKIE_SAME_SITE must be one of: strict, lax, none.");
}


const trustProxyRaw = clean(process.env.TRUST_PROXY);
const trustProxy = trustProxyRaw !== "" ? Number(trustProxyRaw) : isProd ? 1 : 0;
if (!Number.isInteger(trustProxy) || trustProxy < 0) {
  problems.push("TRUST_PROXY must be a whole number of proxy hops (0, 1, 2, ...).");
}

export const config = {
  nodeEnv: NODE_ENV,
  isProd,
  isTest,
  port,
  mongoUri,
  jwtSecret,
  stream: { apiKey: streamApiKey, apiSecret: streamApiSecret },
  resendApiKey,
  mailFrom,
  clientUrl: clientOrigins[0] || "",
  allowedOrigins,
  cookie: {
    sameSite,
    secure: isProd || sameSite === "none",
  },
  trustProxy,
};

/** Names-only list of configuration problems (empty when everything required is present). */
export const getConfigProblems = () => [...problems];
export const getConfigWarnings = () => [...warnings];
