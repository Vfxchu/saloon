import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

type BadgeType = "open" | "closed" | "closingSoon" | "upcoming" | "completed" | "cancelled";

interface StatusBadgeProps {
  type: BadgeType;
  label?: string;
}

export function StatusBadge({ type, label }: StatusBadgeProps) {
  const colors = useColors();

  const configs: Record<BadgeType, { bg: string; text: string; defaultLabel: string }> = {
    open: { bg: colors.successLight, text: colors.success, defaultLabel: "Open Now" },
    closed: { bg: colors.errorLight, text: colors.error, defaultLabel: "Closed" },
    closingSoon: { bg: colors.warningLight, text: colors.warning, defaultLabel: "Closing Soon" },
    upcoming: { bg: colors.primaryLight, text: colors.primaryDark, defaultLabel: "Upcoming" },
    completed: { bg: colors.successLight, text: colors.success, defaultLabel: "Completed" },
    cancelled: { bg: colors.errorLight, text: colors.error, defaultLabel: "Cancelled" },
  };

  const config = configs[type];

  const s = StyleSheet.create({
    badge: {
      backgroundColor: config.bg,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      alignSelf: "flex-start",
    },
    text: {
      fontSize: 11,
      fontFamily: "Poppins_500Medium",
      color: config.text,
    },
  });

  return (
    <View style={s.badge}>
      <Text style={s.text}>{label ?? config.defaultLabel}</Text>
    </View>
  );
}
