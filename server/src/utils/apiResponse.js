const DEFAULT_SUCCESS_MESSAGE = "Dashboard summary retrieved successfully";
const DEFAULT_ERROR_MESSAGE = "Something went wrong";

function assertMessage(message) {
  if (typeof message !== "string" || message.trim().length === 0) {
    throw new TypeError("message must be a non-empty string.");
  }
}

function createSuccessResponse(data, message = DEFAULT_SUCCESS_MESSAGE) {
  assertMessage(message);

  return {
    success: true,
    message,
    data,
  };
}

function createErrorResponse(message = DEFAULT_ERROR_MESSAGE) {
  assertMessage(message);

  return {
    success: false,
    message,
    data: null,
  };
}

function assertStatusCode(statusCode) {
  if (!Number.isInteger(statusCode) || statusCode < 100 || statusCode > 599) {
    throw new TypeError("statusCode must be an integer between 100 and 599.");
  }
}

function sendSuccess(
  response,
  data,
  message = DEFAULT_SUCCESS_MESSAGE,
  statusCode = 200
) {
  assertStatusCode(statusCode);
  return response.status(statusCode).json(createSuccessResponse(data, message));
}

function sendError(
  response,
  message = DEFAULT_ERROR_MESSAGE,
  statusCode = 500
) {
  assertStatusCode(statusCode);
  return response.status(statusCode).json(createErrorResponse(message));
}

module.exports = {
  DEFAULT_SUCCESS_MESSAGE,
  DEFAULT_ERROR_MESSAGE,
  createSuccessResponse,
  createErrorResponse,
  sendSuccess,
  sendError,
};
