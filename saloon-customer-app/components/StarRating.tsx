import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: number;
}

export function StarRating({ rating, reviewCount, size = 14 }: StarRatingProps) {
  const colors = useColors();

  const s = StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    ratingText: {
      fontSize: size - 1,
      fontFamily: "Poppins_600SemiBold",
      color: colors.gray800,
    },
    countText: {
      fontSize: size - 1,
      fontFamily: "Poppins_400Regular",
      color: colors.gray600,
    },
  });

  return (
    <View style={s.row}>
      <Ionicons name="star" size={size} color={colors.starFilled} />
      <Text style={s.ratingText}>{rating.toFixed(1)}</Text>
      {reviewCount !== undefined && (
        <Text style={s.countText}>({reviewCount})</Text>
      )}
    </View>
  );
}
