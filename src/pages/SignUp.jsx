import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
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

export default function SignUp() {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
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
    const { error: signUpError } = await authClient.signUp.email({
      name: form.name,
      email: form.email,
      password: form.password,
    });
    setLoading(false);
    if (signUpError) {
      setError(signUpError.message || "Could not create your account.");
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
        `Google sign-up failed: ${result.error.message || "server error"}. ` +
          (import.meta.env.DEV
            ? "Make sure the server is running (npm run dev in study-agri-server)."
            : "Please try again in a moment.")
      );
    }
  }

  return (
    <section className="mx-auto w-[min(460px,92%)] py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-brand">Sign-up to register your farm</CardTitle>
          <CardDescription>Create your account to open your farm dashboard.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" name="name" required value={form.name} onChange={handleChange} placeholder="Your name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required minLength={8} value={form.password} onChange={handleChange} placeholder="At least 8 characters" />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <div className="flex items-center gap-3 text-xs uppercase text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button variant="outline" size="lg" className="w-full" onClick={handleGoogle}>
            <GoogleIcon className="mr-2 size-5" />
            Sign up with Google
          </Button>
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          Already registered?&nbsp;
          <Link to="/signin" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </CardFooter>
      </Card>
    </section>
  );
}
