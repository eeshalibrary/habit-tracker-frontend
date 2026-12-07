import axios from "axios";

export default axios.create({
  baseURL: process.env.REACT_APP_API_BASE || "https://habit-tracker-backend-512u.onrender.com",
});

export const errorText = (err, fallback) => err.response?.data?.message || fallback;
