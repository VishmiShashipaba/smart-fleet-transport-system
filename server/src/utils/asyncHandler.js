// Wrap an async controller so any thrown error goes to the error middleware.
// Usage: router.get("/", asyncHandler(async (req, res) => { ... }));
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
