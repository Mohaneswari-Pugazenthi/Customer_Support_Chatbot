import type { ReactNode } from "react";
import { Sparkles, ShieldCheck, Zap, BookOpen } from "lucide-react";
import { motion } from "framer-motion";

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-neutral-950">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-950 via-neutral-950 to-neutral-950 p-12 lg:flex">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600">
            <Sparkles className="h-4.5 w-4.5 text-neutral-950" />
          </div>
          <span className="text-lg font-semibold text-white">NovaMart Support</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative space-y-6"
        >
          <h2 className="text-3xl font-semibold leading-tight text-white">
            AI-powered support, <br /> resolved in seconds.
          </h2>
          <p className="max-w-md text-neutral-400">
            NovaMart pairs a retrieval-augmented AI assistant with real ticketing and knowledge
            base tools — so customers get answers fast, and your team stays focused on what
            actually needs a human.
          </p>
          <div className="space-y-3 pt-2 text-sm text-neutral-300">
            <div className="flex items-center gap-3">
              <Zap className="h-4 w-4 text-emerald-400" /> Instant Gemini-powered answers
            </div>
            <div className="flex items-center gap-3">
              <BookOpen className="h-4 w-4 text-emerald-400" /> Grounded in your knowledge base
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-emerald-400" /> Secure, role-based access
            </div>
          </div>
        </motion.div>

        <p className="relative text-xs text-neutral-600">
          &copy; {new Date().getFullYear()} NovaMart. All rights reserved.
        </p>
      </div>

      <div className="flex w-full flex-1 items-center justify-center p-6 lg:w-1/2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="mb-8 lg:hidden flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600">
              <Sparkles className="h-4 w-4 text-neutral-950" />
            </div>
            <span className="text-base font-semibold text-white">NovaMart Support</span>
          </div>
          <h1 className="text-2xl font-semibold text-white">{title}</h1>
          <p className="mt-1 mb-8 text-sm text-neutral-500">{subtitle}</p>
          {children}
        </motion.div>
      </div>
    </div>
  );
}
