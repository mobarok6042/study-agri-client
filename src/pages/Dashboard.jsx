import { useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  authClient,
  rememberAccount,
  SIGN_IN_REQUIRED_MESSAGE,
} from "@/lib/auth-client.js";

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();

  // A signed-in user (for example after Google sign-in) is remembered in this browser.
  useEffect(() => {
    if (session) rememberAccount();
  }, [session]);

  if (isPending) {
    return <p className="py-24 text-center text-muted-foreground">Loading your dashboard...</p>;
  }

  if (!session) {
    return (
      <Navigate to="/signin" replace state={{ message: SIGN_IN_REQUIRED_MESSAGE }} />
    );
  }

  const { user } = session;

  async function handleSignOut() {
    await authClient.signOut();
    navigate("/", { replace: true });
  }

  return (
    <section className="mx-auto w-[min(760px,92%)] py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl text-[#0f3d2e]">Farm Dashboard</CardTitle>
          <CardDescription>Welcome, {user.name}.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-3 text-sm">
          <p>
            <strong>Email:</strong> {user.email}
          </p>
          <p>
            <strong>Member since:</strong>{" "}
            {new Date(user.createdAt).toLocaleDateString()}
          </p>
          <p className="pt-2 text-muted-foreground">
            Your farm tools will appear here.
          </p>
        </CardContent>

        <CardFooter>
          <Button variant="outline" onClick={handleSignOut}>
            Sign out
          </Button>
        </CardFooter>
      </Card>
    </section>
  );
}
