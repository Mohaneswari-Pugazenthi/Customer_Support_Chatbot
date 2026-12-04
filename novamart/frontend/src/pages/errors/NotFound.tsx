import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10">
        <Compass className="h-8 w-8 text-emerald-400" />
      </div>
      <h1 className="text-5xl font-bold text-neutral-100">404</h1>
      <p className="max-w-sm text-sm text-neutral-500">
        This page wandered off. Let's get you back to somewhere useful.
      </p>
      <Link to="/">
        <Button>Back home</Button>
      </Link>
    </div>
  );
}
