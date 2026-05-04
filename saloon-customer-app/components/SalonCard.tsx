import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import {
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import type { Salon } from "@/data/salons";

interface SalonCardProps {
  salon: Salon;
  horizontal?: boolean;
}

export function SalonCard({ salon, horizontal = false }: SalonCardProps) {
  const colors = useColors();
  const router = useRouter();
  const { favorites, toggleFavorite } = useApp();
  const isFavorite = favorites.includes(salon.id);

  function handleFavorite() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(salon.id);
  }

  function handlePress() {
    router.push({ pathname: "/salon/[id]", params: { id: salon.id } } as any);
  }

  function handleCall() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`tel:${salon.phone.replace(/\s/g, "")}`);
  }

  function handleChat() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/chat/[id]", params: { id: salon.id, name: salon.name, type: "salon" } } as any);
  }

  const s = StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: 12,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.gray100,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
      elevation: 2,
      width: horizontal ? 260 : undefined,
    },
    imageContainer: {
      position: "relative",
    },
    image: {
      width: "100%",
      height: horizontal ? 130 : 180,
      resizeMode: "cover",
    },
    favoriteBtn: {
      position: "absolute",
      top: 10,
      right: 10,
      backgroundColor: "rgba(0,0,0,0.35)",
      borderRadius: 20,
      padding: 6,
    },
    content: {
      padding: 12,
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 4,
    },
    name: {
      fontSize: 16,
      fontFamily: "Poppins_600SemiBold",
      color: colors.gray800,
      flex: 1,
      marginRight: 8,
    },
    price: {
      fontSize: 13,
      fontFamily: "Poppins_500Medium",
      color: colors.gray600,
    },
    meta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      marginBottom: 4,
    },
    metaText: {
      fontSize: 12,
      fontFamily: "Poppins_400Regular",
      color: colors.gray600,
    },
    dot: {
      width: 3,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.gray400,
    },
    tagsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 4,
      marginBottom: 6,
    },
    tagText: {
      fontSize: 11,
      fontFamily: "Poppins_400Regular",
      color: colors.gray600,
    },
    badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    badgeDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    badgeText: {
      fontSize: 11,
      fontFamily: "Poppins_500Medium",
    },
    quickActions: {
      flexDirection: "row",
      gap: 8,
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.gray100,
    },
    quickBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: colors.primary + "12",
    },
    quickBtnText: {
      fontSize: 12,
      fontFamily: "Poppins_600SemiBold",
      color: colors.primary,
    },
  });

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={handlePress} style={s.card}>
      <View style={s.imageContainer}>
        <Image
          source={salon.coverImage ?? (salon.coverImageUrl ? { uri: salon.coverImageUrl } : require("../assets/images/salon-hero-1.png"))}
          style={s.image}
        />
        <TouchableOpacity style={s.favoriteBtn} onPress={handleFavorite} activeOpacity={0.8}>
          <Ionicons
            name={isFavorite ? "heart" : "heart-outline"}
            size={18}
            color={isFavorite ? colors.error : "#fff"}
          />
        </TouchableOpacity>
      </View>
      <View style={s.content}>
        <View style={s.row}>
          <Text style={s.name} numberOfLines={1}>{salon.name}</Text>
          <Text style={s.price}>{salon.priceTier}</Text>
        </View>
        <View style={s.meta}>
          <Ionicons name="star" size={13} color={colors.starFilled} />
          <Text style={s.metaText}>
            {salon.rating} ({salon.reviewCount})
          </Text>
          <View style={s.dot} />
          <Text style={s.metaText}>{salon.distance}</Text>
        </View>
        <View style={s.tagsRow}>
          <Text style={s.tagText}>{salon.tags.join(" · ")}</Text>
        </View>
        <View style={s.badge}>
          <View
            style={[
              s.badgeDot,
              { backgroundColor: salon.openNow ? colors.success : colors.error },
            ]}
          />
          <Text
            style={[
              s.badgeText,
              { color: salon.openNow ? colors.success : colors.error },
            ]}
          >
            {salon.openNow ? "Open Now" : "Closed"}
          </Text>
          {!salon.openNow && (
            <Text style={[s.metaText, { marginLeft: 4 }]}>Opens tomorrow</Text>
          )}
        </View>
        <View style={s.quickActions}>
          <TouchableOpacity style={s.quickBtn} onPress={handleCall} activeOpacity={0.8}>
            <Ionicons name="call" size={14} color={colors.primary} />
            <Text style={s.quickBtnText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickBtn} onPress={handleChat} activeOpacity={0.8}>
            <Ionicons name="chatbubble-ellipses" size={14} color={colors.primary} />
            <Text style={s.quickBtnText}>Chat</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}
