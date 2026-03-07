export const themePresets = {
  blue: {
    name: "Blue",
    primary: "#2563EB",
    hover: "#1D4ED8",
    light: "#EFF6FF",
    lighter: "#3B82F6",
    accent: "#BFDBFE",
    secondary: "#93C5FD",
  },
  gold: {
    name: "Gold",
    primary: "#D4941A",
    hover: "#B87D15",
    light: "#FEF3C7",
    lighter: "#E5A623",
    accent: "#FDE68A",
    secondary: "#FCD34D",
  },
  orange: {
    name: "Orange",
    primary: "#EA580C",
    hover: "#C2410C",
    light: "#FFF7ED",
    lighter: "#F97316",
    accent: "#FED7AA",
    secondary: "#FDBA74",
  },
  red: {
    name: "Red",
    primary: "#DC2626",
    hover: "#B91C1C",
    light: "#FEF2F2",
    lighter: "#EF4444",
    accent: "#FECACA",
    secondary: "#FCA5A5",
  },
  gray: {
    name: "Gray",
    primary: "#4B5563",
    hover: "#374151",
    light: "#F3F4F6",
    lighter: "#6B7280",
    accent: "#D1D5DB",
    secondary: "#9CA3AF",
  },
  yellow: {
    name: "Yellow",
    primary: "#CA8A04",
    hover: "#A16207",
    light: "#FEFCE8",
    lighter: "#EAB308",
    accent: "#FEF08A",
    secondary: "#FDE047",
  },
  green: {
    name: "Green",
    primary: "#059669",
    hover: "#047857",
    light: "#ECFDF5",
    lighter: "#10B981",
    accent: "#A7F3D0",
    secondary: "#6EE7B7",
  },
  purple: {
    name: "Purple",
    primary: "#7C3AED",
    hover: "#6D28D9",
    light: "#F5F3FF",
    lighter: "#8B5CF6",
    accent: "#DDD6FE",
    secondary: "#C4B5FD",
  },
};

export const themeOrder = ["blue", "gold", "orange", "red", "gray", "yellow", "green", "purple"];

export function applyTheme(presetKey) {
  const theme = themePresets[presetKey] || themePresets.gold;
  const root = document.documentElement;
  root.style.setProperty("--theme-primary", theme.primary);
  root.style.setProperty("--theme-hover", theme.hover);
  root.style.setProperty("--theme-light", theme.light);
  root.style.setProperty("--theme-lighter", theme.lighter);
  root.style.setProperty("--theme-accent", theme.accent);
  root.style.setProperty("--theme-secondary", theme.secondary);
}
