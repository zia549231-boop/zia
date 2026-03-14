import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { NavLink, useNavigate } from "react-router-dom";
import { getData } from "../context/userContext.jsx";

export default function Login() {
  const { setUser } = getData();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);

      const res = await axios.post("http://localhost:8000/user/login", formData, {
        headers: { "Content-Type": "application/json" },
      });

      // ✅ Check backend response fields
      if (res.data.success) {
        setUser(res.data.user);
        localStorage.setItem("accessToken", res.data.accessToken);
        localStorage.setItem("email", res.data.user.email); // store email for assessment

        toast.success(res.data.message);
        navigate("/"); // redirect to home or dashboard
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      console.error(error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-green-800 to-indigo-900 px-4">
      <div className="w-full max-w-md bg-gray-900 text-white rounded-2xl shadow-2xl p-8 border border-indigo-500/30">
        <h1 className="text-3xl font-bold text-center text-yellow-400">Welcome Back</h1>
        <p className="text-center text-yellow-400 text-sm mt-1">
          Login to continue your heart health journey 💟
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              className="w-full mt-1 px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Password</label>
              <NavLink to="/forgot-password" className="text-xs text-yellow-400 hover:underline">
                Forgot password?
              </NavLink>
            </div>
            <div className="relative mt-1">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-700 transition rounded-lg py-2 font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-4">
          Don’t have an account?{" "}
          <NavLink to="/signup" className="text-yellow-400 hover:underline">
            Create one
          </NavLink>
        </p>
      </div>
    </div>
  );
}
