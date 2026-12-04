import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10">
        <ShieldAlert className="h-8 w-8 text-amber-400" />
      </div>
      <h1 className="text-2xl font-semibold text-neutral-100">Access restricted</h1>
      <p className="max-w-sm text-sm text-neutral-500">
        You don't have permission to view this page. If you think this is a mistake, contact
        your workspace admin.
      </p>
      <Link to="/">
        <Button variant="secondary">Back home</Button>
      </Link>
    </div>
  );
}
