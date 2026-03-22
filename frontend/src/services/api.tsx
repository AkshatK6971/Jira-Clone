import axios from "axios";
import { toast } from "react-toastify";

export const api = axios.create({
  baseURL: "http://localhost:3000",
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,

  (error) => {

    if (!error.response) {
      toast.error("Unable to connect to server. Please try again.");
      return Promise.reject(error);
    }

    const status = error.response.status;
    const message = error.response.data?.message;
    console.log("API Error:", { message });

    if (status === 400) {
      if (Array.isArray(message)) {
        message.forEach((msg) => toast.error(msg));
      } else {
        toast.error(message || "Bad request. Please check your input.");
      }
    }

    else if (status === 500) {
      toast.error("Server error. Please try again later.");
    }

    else {
      toast.error(message || "Something went wrong.");
    }

    return Promise.reject(error);
  }
);