"use client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <GlassButton aria-label="Toggle theme" onClick={() => setTheme(dark ? "light" : "dark")} className="w-10 !px-0">
      {mounted ? (dark ? <Sun size={16} /> : <Moon size={16} />) : <span className="block h-4 w-4" />}
    </GlassButton>
  );
}
