import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import Navbar from "../components/common/navbar";
import Footer from "../components/common/footer";
import { useAuth } from "../context/useauth";
import { toast } from "react-toastify";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      await login({ email, password });
      toast.success("Logged in successfully!");
      navigate("/dashboard");
    } catch {
      setPassword("");
      setEmail("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-neutral-950 text-white min-h-screen flex flex-col">

      <Navbar />

      <main className="grow flex items-center justify-center px-6 pt-24">

        <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-xl p-8">

          <h1 className="text-2xl font-bold mb-6 text-center">
            Login to your account
          </h1>

          <form className="space-y-5" onSubmit={handleSubmit}>

            <div>
              <label className="block text-sm mb-2 text-neutral-300">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-neutral-300">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded-lg font-semibold transition disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>

          <p className="text-neutral-400 text-sm text-center mt-6">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-blue-500 hover:text-blue-400"
            >
              Register
            </Link>
          </p>

        </div>

      </main>

      <Footer />

    </div>
  );
}