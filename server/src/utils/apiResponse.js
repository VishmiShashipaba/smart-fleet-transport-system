export function createSuccessResponse(data, message = 'Success') {
  return { success: true, message, data };
}

export function createErrorResponse(message = 'Something went wrong', data = null) {
  return { success: false, message, data };
}

export function sendSuccess(res, data, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json(createSuccessResponse(data, message));
}

export function sendError(res, message = 'Something went wrong', statusCode = 500) {
  return res.status(statusCode).json(createErrorResponse(message));
}
