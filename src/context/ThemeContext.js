import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import * as Battery from "expo-battery";

import { loadJson, saveJson } from "../lib/localStore";

const lightColors = {
  background: "#F6F8FB",
  surface: "#FFFFFF",
  surfaceAlt: "#EAF0F6",
  text: "#15202B",
  muted: "#657786",
  border: "#D8E1EA",
  primary: "#116A7B",
  primaryText: "#FFFFFF",
  accent: "#F45B69",
  warning: "#B7791F",
  success: "#2F855A",
  danger: "#C53030"
};

const darkColors = {
  background: "#101318",
  surface: "#1A212B",
  surfaceAlt: "#253041",
  text: "#F4F7FA",
  muted: "#A5B4C4",
  border: "#354256",
  primary: "#55C2A3",
  primaryText: "#061311",
  accent: "#FFB86B",
  warning: "#F6C177",
  success: "#8BD5A2",
  danger: "#FF6B6B"
};

const minimalColors = {
  background: "#050505",
  surface: "#111111",
  surfaceAlt: "#1C1C1C",
  text: "#F5F5F5",
  muted: "#B9B9B9",
  border: "#333333",
  primary: "#F4D35E",
  primaryText: "#111111",
  accent: "#9FD8CB",
  warning: "#F4D35E",
  success: "#B9FBC0",
  danger: "#FF8A8A"
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const scheme = useColorScheme();
  const [preference, setPreference] = useState("system");
  const [batteryLevel, setBatteryLevel] = useState(1);

  useEffect(() => {
    loadJson("themePreference", "system").then(setPreference);

    Battery.getBatteryLevelAsync().then((level) => {
      if (typeof level === "number") {
        setBatteryLevel(level);
      }
    });

    const subscription = Battery.addBatteryLevelListener(({ batteryLevel: level }) => {
      if (typeof level === "number") {
        setBatteryLevel(level);
      }
    });

    return () => subscription?.remove?.();
  }, []);

  const mode = preference === "system" ? scheme || "light" : preference;
  const lowBattery = batteryLevel > 0 && batteryLevel < 0.2;
  const colors = lowBattery ? minimalColors : mode === "dark" ? darkColors : lightColors;

  const value = useMemo(
    () => ({
      mode,
      preference,
      colors,
      lowBattery,
      batteryLevel,
      setPreference: (nextPreference) => {
        setPreference(nextPreference);
        saveJson("themePreference", nextPreference);
      }
    }),
    [batteryLevel, colors, lowBattery, mode, preference]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return value;
}
