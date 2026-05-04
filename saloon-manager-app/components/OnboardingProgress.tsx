import React from "react";
import { View, StyleSheet } from "react-native";
import { useColors } from "@/hooks/useColors";

type Props = {
  progress: number;
};

export function OnboardingProgress({ progress }: Props) {
  const colors = useColors();
  return (
    <View style={[styles.container, { backgroundColor: colors.gray100 }]}>
      <View
        style={[
          styles.fill,
          {
            backgroundColor: colors.primary,
            width: `${Math.min(100, Math.max(0, progress))}%` as any,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    marginHorizontal: 20,
  },
  fill: {
    height: "100%",
    borderRadius: 2,
  },
});
