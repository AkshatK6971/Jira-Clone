import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { router } from "./routes/route";
import { AuthProvider } from "./context/authprovider";
import { ToastContainer } from "react-toastify";
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <AuthProvider>
  <RouterProvider router={router} />
  <ToastContainer position="top-right" theme="dark" autoClose={3000} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss pauseOnHover />
  </AuthProvider>
);
