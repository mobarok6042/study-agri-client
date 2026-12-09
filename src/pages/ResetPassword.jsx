import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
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
import { authClient } from "@/lib/auth-client.js";

const MIN_PASSWORD_LENGTH = 8;

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // The server redirects here with ?token=... on success, or ?error=INVALID_TOKEN when the link is expired or already used.
  const token = searchParams.get("token");
  const linkInvalid = searchParams.get("error") === "INVALID_TOKEN" || !token;

  const [form, setForm] = useState({ password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (form.password !== form.confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setLoading(true);
    const { error: resetError } = await authClient
      .resetPassword({ newPassword: form.password, token })
      .catch((err) => ({ error: { message: err.message } }));
    setLoading(false);
    if (resetError) {
      setError(resetError.message || "Could not reset the password. The link may have expired.");
      return;
    }
    navigate("/signin", { replace: true, state: { message: "password updated. sign in with your new password" } });
  }

  return (
    <section className="mx-auto flex w-[min(460px,92%)] flex-col gap-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-brand">Reset password</CardTitle>
          <CardDescription>Choose a new password for your Study Agri account.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {linkInvalid ? (
            <Alert variant="destructive">
              <AlertDescription>
                This reset link is invalid or has expired. Request a new one from the forgot password page.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">New password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={MIN_PASSWORD_LENGTH}
                    value={form.password}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm">Confirm new password</Label>
                  <Input
                    id="confirm"
                    name="confirm"
                    type="password"
                    required
                    minLength={MIN_PASSWORD_LENGTH}
                    value={form.confirm}
                    onChange={handleChange}
                  />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading ? "Saving..." : "Set new password"}
                </Button>
              </form>
            </>
          )}
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          <Link to={linkInvalid ? "/forgot-password" : "/signin"} className="font-semibold text-primary hover:underline">
            {linkInvalid ? "Request a new link" : "Back to sign in"}
          </Link>
        </CardFooter>
      </Card>
    </section>
  );
}
