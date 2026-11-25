export const DEFAULT_SUCCESS_MESSAGE =
  "Dashboard summary retrieved successfully";
export const DEFAULT_ERROR_MESSAGE = "Something went wrong";

function assertMessage(message) {
  if (typeof message !== "string" || !message.trim()) {
    throw new TypeError("message must be a non-empty string.");
  }
}

export function createSuccessResponse(
  data,
  message = DEFAULT_SUCCESS_MESSAGE
) {
  assertMessage(message);
  return { success: true, message, data };
}

export function createErrorResponse(message = DEFAULT_ERROR_MESSAGE) {
  assertMessage(message);
  return { success: false, message, data: null };
}

function assertStatusCode(statusCode) {
  if (!Number.isInteger(statusCode) || statusCode < 100 || statusCode > 599) {
    throw new TypeError("statusCode must be an integer between 100 and 599.");
  }
}

export function sendSuccess(
  response,
  data,
  message = DEFAULT_SUCCESS_MESSAGE,
  statusCode = 200
) {
  assertStatusCode(statusCode);
  return response.status(statusCode).json(createSuccessResponse(data, message));
}

export function sendError(
  response,
  message = DEFAULT_ERROR_MESSAGE,
  statusCode = 500
) {
  assertStatusCode(statusCode);
  return response.status(statusCode).json(createErrorResponse(message));
}
