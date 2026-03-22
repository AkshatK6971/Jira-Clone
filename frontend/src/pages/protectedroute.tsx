import { Navigate, Outlet } from "react-router";
import Sidebar from "../components/common/sidebar";
import Navbar from "../components/common/navbar";
import Footer from "../components/common/footer";
import { useAuth } from "../context/useauth";
import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function ProtectedRoute() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await api.get("/user/me");
        setUser(res.data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    if (!user) {
      checkAuth();
    } else {
      setLoading(false);
    }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

    if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-neutral-950 text-white">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col">
      <Navbar />
      <div className="flex flex-1 pt-16">
        <Sidebar />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}