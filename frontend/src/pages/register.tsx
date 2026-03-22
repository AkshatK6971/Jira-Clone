import { Link } from "react-router";
import Navbar from "../components/common/navbar";
import Footer from "../components/common/footer";
import { api } from "../services/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";
import { useState } from "react";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    try{
      await api.post("/auth/signup", { email, password, name });
      toast.success("Account created successfully! Please login.");
      navigate("/login");
    }
    catch{
      setEmail("");
      setPassword("");
      setName("");
    }
    finally{
      setLoading(false);
    }
  }

  return (
    <div className="bg-neutral-950 text-white min-h-screen flex flex-col">

      <Navbar />

      <main className="grow flex items-center justify-center px-6 pt-24">

        <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-xl p-8">

          <h1 className="text-2xl font-bold mb-6 text-center">
            Create your account
          </h1>

          <form className="space-y-5" onSubmit={handleSubmit}>

            <div>
              <label className="block text-sm mb-2 text-neutral-300">
                Name
              </label>
              <input
                type="text"
                className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-neutral-300">
                Email
              </label>
              <input
                type="email"
                className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-neutral-300">
                Password
              </label>
              <input
                type="password"
                className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded-lg font-semibold transition"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <p className="text-neutral-400 text-sm text-center mt-6">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-blue-500 hover:text-blue-400"
            >
              Login
            </Link>
          </p>

        </div>

      </main>

      <Footer />

    </div>
  );
}