import type { TextProps as RNTextProps } from "react-native";

import React from "react";
import { Text as RNText } from "react-native";
import { StyleSheet, UnistylesVariants } from "react-native-unistyles";

type TextVariants = UnistylesVariants<typeof styles>;

interface CustomTextProps extends Omit<RNTextProps, "style">, TextVariants {
  style?: RNTextProps["style"];
  children: React.ReactNode;
}

export function Text({
  size,
  color,
  font,
  align,
  decoration,
  style,
  children,
  ...props
}: CustomTextProps) {
  styles.useVariants({ size, color, font, align, decoration });

  return (
    <RNText style={[styles.text, style]} {...props}>
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create((theme) => ({
  text: {
    variants: {
      align: {
        left: {
          textAlign: "left",
        },
        center: {
          textAlign: "center",
        },
        right: {
          textAlign: "right",
        },
        justify: {
          textAlign: "justify",
        },
        default: {
          textAlign: "left",
        },
      },
      color: {
        white: {
          color: theme.colors.white,
        },
        black: {
          color: theme.colors.black,
        },
        card: {
          color: theme.colors.card,
        },
        accent: {
          color: theme.colors.accent,
        },
        danger: {
          color: theme.colors.danger,
        },
        primary: {
          color: theme.colors.primary,
        },
        background: {
          color: theme.colors.background,
        },
        foreground: {
          color: theme.colors.foreground,
        },
        default: {
          color: theme.colors.foreground,
        },
      },
      decoration: {
        none: {
          textDecorationLine: "none",
        },
        underline: {
          textDecorationLine: "underline",
        },
        "line-through": {
          textDecorationLine: "line-through",
        },
        "underline line-through": {
          textDecorationLine: "underline line-through",
        },
        default: {
          textDecorationLine: "none",
        },
      },
      font: {
        body: {
          fontFamily: "BodyFont",
        },
        heading: {
          fontFamily: "HeadingFont",
        },
        default: {
          fontFamily: "BodyFont",
        },
      },
      size: {
        title: {
          fontSize: theme.fontSize.title,
        },
        heading: {
          fontSize: theme.fontSize.heading,
        },
        subheading: {
          fontSize: theme.fontSize.subheading,
        },
        body: {
          fontSize: theme.fontSize.body,
        },
        caption: {
          fontSize: theme.fontSize.caption,
        },
        label: {
          fontSize: theme.fontSize.label,
        },
        default: {
          fontSize: theme.fontSize.body,
        },
      },
    },
  },
}));
