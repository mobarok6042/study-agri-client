import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  authClient,
  hasAccountHint,
  SIGN_IN_REQUIRED_MESSAGE,
} from "@/lib/auth-client.js";
import { api } from "@/lib/api.js";
import { cn } from "@/lib/utils";
import SplitText from "@/components/fx/SplitText.jsx";
import BlurText from "@/components/fx/BlurText.jsx";

const bigButton = cn(buttonVariants({ size: "lg" }), "h-14 px-10 text-lg shadow-xl");

// Signed in: "Open Dashboard" if a farm already exists, otherwise "Create Your Dashboard".
function SignedInAction() {
  const [hasFarm, setHasFarm] = useState(null); // null while the farm is being checked

  useEffect(() => {
    let active = true;
    api("/farm")
      .then((data) => active && setHasFarm(Boolean(data.farm)))
      .catch(() => active && setHasFarm(false));
    return () => {
      active = false;
    };
  }, []);

  // Render nothing until we know, so the wrong label never flashes.
  if (hasFarm === null) return null;

  return (
    <Link to="/dashboard" className={bigButton}>
      {hasFarm ? "Open Dashboard" : "Create Your Dashboard"}
    </Link>
  );
}

function CallToAction() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return null;

  if (session) return <SignedInAction />;

  // Signed up before, but not signed in now: go to sign-in with a notice.
  if (hasAccountHint()) {
    return (
      <Link
        to="/signin"
        state={{ message: SIGN_IN_REQUIRED_MESSAGE }}
        className={bigButton}
      >
        Go to Dashboard
      </Link>
    );
  }

  // Not signed up: large prompt to register.
  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-3xl font-extrabold md:text-5xl">
        Sign-up to register your farm
      </p>
      <Link to="/signup" className={bigButton}>
        Sign up
      </Link>
    </div>
  );
}

const stats = [
  { value: "4+", label: "Animal groups" },
  { value: "11", label: "Feed types compared" },
  { value: "100%", label: "Free to learn" },
];

export default function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[92vh] items-center justify-center overflow-hidden bg-[#0f3d2e] py-24 text-white"
    >
      <video
        className="absolute inset-0 size-full object-cover"
        src="/bannervid.mp4"
        poster="/banner-poster.jpg"
        preload="auto"
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0f3d2e]/65 to-[#0f3d2e]/85" />

      <div className="relative z-10 mx-auto flex w-[min(1140px,92%)] flex-col items-center text-center">
        <Badge className="bg-white/15 px-3 py-1 text-sm font-semibold text-white hover:bg-white/15">
          Animal Nutrition Study
        </Badge>
        <h1 className="mt-5 text-4xl font-extrabold leading-tight md:text-6xl">
          <SplitText
            text="Healthy Animals Start with"
            tag="span"
            splitType="words"
            delay={70}
            duration={0.9}
            className="block"
          />
          <SplitText
            text="Smart Feed"
            tag="span"
            splitType="chars"
            delay={35}
            duration={0.8}
            className="block text-[#f5b335]"
          />
        </h1>
        <BlurText
          text="Explore how the right food, balanced nutrients, and good feeding practices help livestock and poultry grow strong, stay productive, and support sustainable farming."
          animateBy="words"
          delay={60}
          className="mt-5 max-w-2xl justify-center text-lg opacity-90"
        />

        <div className="my-12">
          <CallToAction />
        </div>

        <ul className="flex flex-wrap justify-center gap-10">
          {stats.map((s) => (
            <li key={s.label}>
              <strong className="block text-3xl font-bold text-[#f5b335]">{s.value}</strong>
              <span className="text-sm opacity-85">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
