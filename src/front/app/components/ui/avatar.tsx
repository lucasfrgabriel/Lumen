"use client";

import * as React from "react";

import { cn } from "@/app/lib/utils";

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg";
}

export function Avatar({ className, children, size = "md", ...props }: AvatarProps) {
  const sizeClasses = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-9 w-9";
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-muted text-foreground/80 select-none aspect-square flex-none",
        sizeClasses,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function AvatarFallback({ className, children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn("text-sm font-medium", className)} {...props}>
      {children}
    </span>
  );
}
