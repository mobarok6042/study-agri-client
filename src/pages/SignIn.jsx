import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import GoogleIcon from "@/components/GoogleIcon.jsx";
import { authClient, rememberAccount } from "@/lib/auth-client.js";

export default function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.message;
  const { data: session, isPending } = authClient.useSession();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isPending && session) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: signInError } = await authClient.signIn.email({
      email: form.email,
      password: form.password,
    });
    setLoading(false);
    if (signInError) {
      setError(signInError.message || "Could not sign in. Check your email and password.");
      return;
    }
    rememberAccount();
    navigate("/dashboard", { replace: true });
  }

  async function handleGoogle() {
    setError("");
    const result = await authClient.signIn
      .social({ provider: "google", callbackURL: `${window.location.origin}/dashboard` })
      .catch((err) => ({ error: { message: err.message } }));
    // On success the browser is redirected to Google, so only failures show here.
    if (result?.error) {
      setError(
        `Google sign-in failed: ${result.error.message || "server error"}. ` +
          (import.meta.env.DEV
            ? "Make sure the server is running (npm run dev in study-agri-server)."
            : "Please try again in a moment.")
      );
    }
  }

  return (
    <section className="mx-auto flex w-[min(460px,92%)] flex-col gap-4 py-16">
      {notice && (
        <Alert>
          <AlertDescription className="text-base font-semibold capitalize">{notice}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-brand">Sign in</CardTitle>
          <CardDescription>Welcome back to Study Agri.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link to="/forgot-password" className="text-sm font-semibold text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Input id="password" name="password" type="password" required value={form.password} onChange={handleChange} />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="flex items-center gap-3 text-xs uppercase text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button variant="outline" size="lg" className="w-full" onClick={handleGoogle}>
            <GoogleIcon className="mr-2 size-5" />
            Continue with Google
          </Button>
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          New to Study Agri?&nbsp;
          <Link to="/signup" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </CardFooter>
      </Card>
    </section>
  );
}
