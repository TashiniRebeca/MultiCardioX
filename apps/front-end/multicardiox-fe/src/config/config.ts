// This tells React where to send API requests
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://rebecas-multicardiox-backend.hf.space";

console.log("Current API URL:", API_BASE_URL);
