// ...existing code...
export const handleError = (res, error) => {
  // Placeholder for error handling
  res.status(500).json({ message: error.message || "Server Error" });
};
