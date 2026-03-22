import { Link } from "react-router";
import { useState } from "react";
import { useAuth } from "../../context/useauth";
import { toast } from "react-toastify";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  const logOut = async () => {
    toast.success("Logged out successfully!");
    await logout();
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-neutral-950 border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        <Link to="/" className="text-xl font-bold text-white">
          Jira Clone
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-neutral-300">

          {!user && (
            <>
              <a href="#features" className="hover:text-white">Features</a>
              <a href="#how" className="hover:text-white">How it works</a>
              <a href="#faq" className="hover:text-white">FAQ</a>

              <Link to="/login" className="hover:text-white">
                Login
              </Link>

              <Link
                to="/register"
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition"
              >
                Get Started
              </Link>
            </>
          )}

          {user && (
            <>
              <Link to="/dashboard" className="hover:text-white">
                Dashboard
              </Link>

              <Link to="/dashboard/profile" className="hover:text-white">
                Profile
              </Link>

              <button
                onClick={logOut}
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition"
              >
                Logout
              </button>
            </>
          )}

        </div>

        <button
          className="md:hidden text-white"
          onClick={() => setOpen(!open)}
        >
          ☰
        </button>
      </div>

      {open && (
        <div className="md:hidden px-6 pb-4 flex flex-col gap-4 text-neutral-300 bg-neutral-950">

          {!user && (
            <>
              <a href="#features">Features</a>
              <a href="#how">How it works</a>
              <a href="#faq">FAQ</a>

              <Link to="/login">Login</Link>

              <Link
                to="/register"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-center"
              >
                Get Started
              </Link>
            </>
          )}

          {user && (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/dashboard/profile">Profile</Link>

              <button
                onClick={logOut}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-center"
              >
                Logout
              </button>
            </>
          )}

        </div>
      )}
    </nav>
  );
}