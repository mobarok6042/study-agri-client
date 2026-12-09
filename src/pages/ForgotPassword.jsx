import { useState } from "react";
import { Link } from "react-router-dom";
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

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: requestError } = await authClient
      .requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      })
      .catch((err) => ({ error: { message: err.message } }));
    setLoading(false);
    if (requestError) {
      setError(requestError.message || "Could not send the reset link. Please try again.");
      return;
    }
    // The same message is shown whether or not the account exists, so the form cannot be used to find accounts.
    setSent(true);
  }

  return (
    <section className="mx-auto flex w-[min(460px,92%)] flex-col gap-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-brand">Forgot password</CardTitle>
          <CardDescription>Enter your account email and we will send you a link to reset your password.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {sent ? (
            <Alert>
              <AlertDescription>
                If an account exists for {email}, a password reset link has been sent. The link expires in one hour. Check your spam folder if it does not arrive.
              </AlertDescription>
            </Alert>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? "Sending..." : "Send reset link"}
              </Button>
            </form>
          )}
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          Remembered it?&nbsp;
          <Link to="/signin" className="font-semibold text-primary hover:underline">
            Back to sign in
          </Link>
        </CardFooter>
      </Card>
    </section>
  );
}
