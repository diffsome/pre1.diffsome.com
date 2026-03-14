import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/core/providers/AuthProvider";
import { useToast } from "@/core/hooks/use-toast";
import { Mail, Lock, ArrowLeft, Loader2 } from "lucide-react";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const { login, getGoogleAuthUrl } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors: { email?: string; password?: string } = {};
      result.error.errors.forEach((err) => {
        if (err.path[0] === "email") fieldErrors.email = err.message;
        if (err.path[0] === "password") fieldErrors.password = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsLoading(true);
    const response = await login(email, password);
    setIsLoading(false);

    if (response.success) {
      toast({
        title: "Welcome back",
        description: "You have successfully signed in.",
      });
      navigate("/");
    } else {
      toast({
        title: "Sign in failed",
        description: response.message,
        variant: "destructive",
      });
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    const result = await getGoogleAuthUrl();

    if (result.success && result.authUrl) {
      window.location.href = result.authUrl;
    } else {
      toast({
        title: "Error",
        description: result.message || "Social login failed. Please try again.",
        variant: "destructive",
      });
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(40_20%_98%)] flex">
      {/* Left - Image */}
      <div className="hidden lg:block lg:w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200&q=80"
          alt="Luxury lifestyle"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[hsl(0_0%_12%)]/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white p-12">
            <Link to="/" className="inline-block mb-8">
              <span className="font-display text-4xl tracking-[0.15em]">DIFFSOME</span>
            </Link>
            <p className="text-white/70 font-light text-lg max-w-md mx-auto">
              Experience the finest curated collection of luxury goods, designed for the discerning individual.
            </p>
          </div>
        </div>
      </div>

      {/* Right - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-[hsl(0_0%_50%)] hover:text-[hsl(0_0%_12%)] transition-colors mb-12"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <Link to="/">
              <span className="font-display text-2xl tracking-[0.15em] text-[hsl(0_0%_12%)]">DIFFSOME</span>
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="font-display text-4xl text-[hsl(0_0%_12%)] mb-2">Welcome Back</h1>
            <p className="text-[hsl(0_0%_50%)] font-light">
              Sign in to continue to your account
            </p>
          </div>

          {/* Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading || isLoading}
            className="w-full py-4 px-6 border border-[hsl(40_10%_85%)] flex items-center justify-center gap-3 text-sm tracking-wide hover:border-[hsl(0_0%_12%)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-8"
          >
            {isGoogleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            Continue with Google
          </button>

          {/* Divider */}
          <div className="divider-elegant mb-8">
            <span className="text-[hsl(0_0%_60%)]">or</span>
          </div>

          {/* Email Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-xs tracking-[0.1em] uppercase text-[hsl(0_0%_40%)] mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(0_0%_50%)]" />
                <input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full py-4 pl-12 pr-4 border bg-white text-sm tracking-wide focus:border-[hsl(38_55%_60%)] outline-none transition-colors ${
                    errors.email ? "border-[hsl(0_72%_51%)]" : "border-[hsl(40_10%_85%)]"
                  }`}
                  disabled={isLoading || isGoogleLoading}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-[hsl(0_72%_51%)] mt-2">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs tracking-[0.1em] uppercase text-[hsl(0_0%_40%)] mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(0_0%_50%)]" />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full py-4 pl-12 pr-4 border bg-white text-sm tracking-wide focus:border-[hsl(38_55%_60%)] outline-none transition-colors ${
                    errors.password ? "border-[hsl(0_72%_51%)]" : "border-[hsl(40_10%_85%)]"
                  }`}
                  disabled={isLoading || isGoogleLoading}
                />
              </div>
              {errors.password && (
                <p className="text-xs text-[hsl(0_72%_51%)] mt-2">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="w-full py-4 bg-[hsl(0_0%_12%)] text-white text-xs tracking-[0.15em] uppercase hover:bg-[hsl(38_55%_50%)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[hsl(0_0%_50%)] mt-8">
            Don't have an account?{" "}
            <Link to="/register" className="text-[hsl(38_55%_50%)] hover:text-[hsl(38_55%_40%)] transition-colors">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
