import { StyleSheet } from "react-native-unistyles";

const roseTheme = {
  colors: {
    white: "#ffffff",
    black: "#000000",
    card: "#fff7fc",
    accent: "#ffc1e3",
    danger: "#d13869",
    success: "#8d9d4f",
    primary: "#e6067a",
    background: "#fff0f8",
    foreground: "#91185c",
  },
  fontSize: {
    title: 32,
    heading: 24,
    subheading: 20,
    body: 16,
    caption: 12,
    label: 10,
  },
  spacing: {
    xs: 6,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    xs: 6,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    full: 9999,
  },
};

const THEMES = {
  rose: roseTheme,
};

const BREAKPOINTS = {
  xs: 0,
  sm: 300,
  md: 500,
  lg: 800,
  xl: 1200,
};

type AppThemes = typeof THEMES;

type AppBreakpoints = typeof BREAKPOINTS;

declare module "react-native-unistyles" {
  export interface UnistylesThemes extends AppThemes {}
  export interface UnistylesBreakpoints extends AppBreakpoints {}
}

StyleSheet.configure({
  settings: {
    initialTheme: "rose",
  },
  themes: THEMES,
  breakpoints: BREAKPOINTS,
});
