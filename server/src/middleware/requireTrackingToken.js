import { timingSafeEqual } from "node:crypto";

function tokensMatch(provided, expected) {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

export function requireTrackingToken(request, response, next) {
  const expectedToken = process.env.TRACKING_INGEST_TOKEN;
  if (!expectedToken) {
    const error = new Error("Tracking ingestion is not configured.");
    error.status = 503;
    return next(error);
  }

  const authorization = request.get("authorization") || "";
  const [scheme, providedToken, ...extra] = authorization.split(" ");
  if (
    scheme !== "Bearer" ||
    !providedToken ||
    extra.length > 0 ||
    !tokensMatch(providedToken, expectedToken)
  ) {
    const error = new Error("Valid tracking ingestion credentials are required.");
    error.status = 401;
    return next(error);
  }

  return next();
}
