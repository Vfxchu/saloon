import React from "react";
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from "react-native";
import { useColors } from "@/hooks/useColors";

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "outline" | "ghost" | "destructive";
  style?: ViewStyle;
  fullWidth?: boolean;
};

export function PrimaryButton({ label, onPress, disabled, loading, variant = "primary", style, fullWidth = true }: Props) {
  const colors = useColors();

  const bgColor =
    variant === "outline" || variant === "ghost"
      ? "transparent"
      : variant === "destructive"
      ? disabled ? colors.gray200 : colors.destructive
      : disabled
      ? colors.gray200
      : colors.primary;

  const textColor =
    variant === "outline"
      ? disabled ? colors.gray400 : colors.primary
      : variant === "ghost"
      ? disabled ? colors.gray400 : colors.gray700
      : colors.primaryForeground;

  const borderColor =
    variant === "outline" ? (disabled ? colors.gray200 : colors.primary) : "transparent";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.button,
        {
          backgroundColor: bgColor,
          borderColor,
          borderWidth: variant === "outline" ? 1.5 : 0,
          borderRadius: colors.radius,
          width: fullWidth ? "100%" : undefined,
          paddingHorizontal: fullWidth ? 0 : 20,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 16,
    fontFamily: "Poppins_600SemiBold",
    letterSpacing: 0.2,
  },
});
