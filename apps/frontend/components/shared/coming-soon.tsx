"use client";

import type { LucideIcon } from "lucide-react";
import { Rocket } from "lucide-react";

interface ComingSoonProps {
  title?: string;
  description?: string;
  icon?: LucideIcon;
}

export function ComingSoon({
  title = "Coming Soon",
  description = "We're working hard to bring this feature to life. Stay tuned!",
  icon: Icon = Rocket,
}: ComingSoonProps) {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center min-h-screen overflow-hidden px-4">
      {/* Decorative blobs matching the app's layout style */}
      <div className="absolute -top-16 -left-16 w-72 h-72 bg-green-300/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -right-16 w-80 h-80 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-green-200/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-lg w-full">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
          </span>
          In Development
        </div>

        {/* Icon */}
        <div className="mb-6 flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-green-300/30 shadow-lg shadow-primary/10">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary/30 to-green-400/40">
            <Icon className="h-8 w-8 text-primary" />
          </div>
        </div>

        {/* Text */}
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-4">
          {title}
        </h1>
        <p className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-md">
          {description}
        </p>

        {/* Decorative divider */}
        <div className="mt-10 flex items-center gap-3">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-primary/40 rounded-full" />
          <div className="h-2 w-2 rounded-full bg-primary/50" />
          <div className="h-px w-24 bg-primary/40 rounded-full" />
          <div className="h-2 w-2 rounded-full bg-primary/50" />
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-primary/40 rounded-full" />
        </div>
      </div>
    </div>
  );
}
