"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "./theme-provider";
import { Tooltip } from "./blog-content-wrapper";

interface ThemeSwitcherProps {
  orientation?: "horizontal" | "vertical";
}

export default function ThemeSwitcher({ orientation = "horizontal" }: ThemeSwitcherProps) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <Tooltip content={isLight ? "Dark Mode" : "Light Mode"} orientation={orientation}>
      <button
        onClick={toggleTheme}
        className="story-button size-[38px]"
        aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      >
        {isLight ? <Moon size={20} /> : <Sun size={20} />}
      </button>
    </Tooltip>
  );
}
