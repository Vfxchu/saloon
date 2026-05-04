import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SalonCard } from "@/components/SalonCard";
import { useApp } from "@/context/AppContext";
import { SALONS } from "@/data/salons";
import { HOME_SERVICE_PROVIDERS } from "@/data/homeServices";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";

export default function FavoritesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { favorites, homeServiceFavorites, toggleHomeServiceFavorite } = useApp();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"salons" | "providers">("salons");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const favoriteSalons = SALONS.filter((s) => favorites.includes(s.id));
  const favoriteProviders = HOME_SERVICE_PROVIDERS.filter((p) => homeServiceFavorites.includes(p.id));

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.gray50 },
    header: {
      backgroundColor: colors.background,
      paddingTop: topPad + 8,
      paddingHorizontal: 16,
      paddingBottom: 0,
      borderBottomWidth: 1,
      borderBottomColor: colors.gray100,
    },
    title: { fontSize: 20, fontFamily: "Poppins_700Bold", color: colors.gray800, marginBottom: 12 },
    segmentRow: { flexDirection: "row", gap: 4 },
    segmentBtn: {
      flex: 1, paddingVertical: 10, alignItems: "center",
      borderBottomWidth: 2, borderBottomColor: "transparent",
    },
    segmentBtnActive: { borderBottomColor: colors.primary },
    segmentText: { fontSize: 14, fontFamily: "Poppins_500Medium", color: colors.gray400 },
    segmentTextActive: { color: colors.primary, fontFamily: "Poppins_600SemiBold" },
    listContent: { padding: 16, gap: 12 },
    emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80 },
    emptyText: {
      fontSize: 16, fontFamily: "Poppins_600SemiBold",
      color: colors.gray800, marginTop: 16, marginBottom: 8,
    },
    emptySubText: {
      fontSize: 13, fontFamily: "Poppins_400Regular",
      color: colors.gray600, textAlign: "center",
      paddingHorizontal: 40, marginBottom: 24,
    },
    exploreBtn: {
      backgroundColor: colors.primary, borderRadius: 24,
      paddingHorizontal: 24, paddingVertical: 12,
    },
    exploreBtnText: { fontSize: 14, fontFamily: "Poppins_500Medium", color: "#fff" },
    providerCard: {
      backgroundColor: colors.background, borderRadius: 14, overflow: "hidden",
      borderWidth: 1, borderColor: colors.gray100,
      shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    },
    providerImage: { width: "100%", height: 120, resizeMode: "cover" },
    providerBody: { padding: 12 },
    providerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    providerName: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: colors.gray800, flex: 1, marginRight: 8 },
    heartBtn: {
      width: 32, height: 32, borderRadius: 16,
      backgroundColor: colors.gray50, borderWidth: 1, borderColor: colors.gray100,
      alignItems: "center", justifyContent: "center",
    },
    categoryBadge: {
      alignSelf: "flex-start", backgroundColor: colors.primaryLight,
      borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 6,
    },
    categoryBadgeText: { fontSize: 11, fontFamily: "Poppins_500Medium", color: colors.primaryDark },
    metaRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
    metaText: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    ratingRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
    ratingText: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },
    bookBtn: {
      marginTop: 10, backgroundColor: colors.primary, borderRadius: 18,
      height: 38, alignItems: "center", justifyContent: "center",
    },
    bookBtnText: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    bottomPad: { height: Platform.OS === "web" ? 118 : 80 + insets.bottom },
  });

  const renderProvider = ({ item }: { item: typeof HOME_SERVICE_PROVIDERS[0] }) => (
    <TouchableOpacity
      style={s.providerCard}
      onPress={() => router.push({ pathname: "/home-services/[id]", params: { id: item.id } } as any)}
      activeOpacity={0.9}
    >
      <Image source={item.coverImage} style={s.providerImage} />
      <View style={s.providerBody}>
        <View style={s.categoryBadge}>
          <Text style={s.categoryBadgeText}>{item.categoryLabel}</Text>
        </View>
        <View style={s.providerTop}>
          <Text style={s.providerName}>{item.name}</Text>
          <TouchableOpacity
            style={s.heartBtn}
            onPress={() => toggleHomeServiceFavorite(item.id)}
            activeOpacity={0.8}
          >
            <Ionicons name="heart" size={15} color="#EF4444" />
          </TouchableOpacity>
        </View>
        <View style={s.ratingRow}>
          <Ionicons name="star" size={12} color="#F59E0B" />
          <Text style={s.ratingText}>{item.rating}</Text>
          <Text style={[s.metaText, { marginLeft: 4 }]}>({item.reviewCount} reviews)</Text>
        </View>
        <View style={s.metaRow}>
          <Ionicons name="location-outline" size={12} color={colors.gray400} />
          <Text style={s.metaText}>{item.location}</Text>
        </View>
        <TouchableOpacity
          style={s.bookBtn}
          onPress={() => router.push({ pathname: "/home-services/[id]", params: { id: item.id } } as any)}
          activeOpacity={0.85}
        >
          <Text style={s.bookBtnText}>Book Now</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const salonsCount = favoriteSalons.length;
  const providersCount = favoriteProviders.length;

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>{t("favorites")}</Text>
        <View style={s.segmentRow}>
          <TouchableOpacity
            style={[s.segmentBtn, activeTab === "salons" && s.segmentBtnActive]}
            onPress={() => setActiveTab("salons")}
            activeOpacity={0.8}
          >
            <Text style={[s.segmentText, activeTab === "salons" && s.segmentTextActive]}>
              Salons {salonsCount > 0 ? `(${salonsCount})` : ""}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.segmentBtn, activeTab === "providers" && s.segmentBtnActive]}
            onPress={() => setActiveTab("providers")}
            activeOpacity={0.8}
          >
            <Text style={[s.segmentText, activeTab === "providers" && s.segmentTextActive]}>
              Home Services {providersCount > 0 ? `(${providersCount})` : ""}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {activeTab === "salons" ? (
        favoriteSalons.length > 0 ? (
          <FlatList
            data={favoriteSalons}
            keyExtractor={(item) => item.id}
            contentContainerStyle={s.listContent}
            renderItem={({ item }) => <SalonCard salon={item} />}
            ListFooterComponent={<View style={s.bottomPad} />}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={s.emptyContainer}>
            <Ionicons name="heart-outline" size={56} color={colors.gray200} />
            <Text style={s.emptyText}>{t("noFavoritesYet")}</Text>
            <Text style={s.emptySubText}>{t("saveSalonsYouLove")}</Text>
            <TouchableOpacity
              style={s.exploreBtn}
              onPress={() => router.push("/(tabs)/explore")}
              activeOpacity={0.85}
            >
              <Text style={s.exploreBtnText}>{t("exploreSalons")}</Text>
            </TouchableOpacity>
          </View>
        )
      ) : (
        favoriteProviders.length > 0 ? (
          <FlatList
            data={favoriteProviders}
            keyExtractor={(item) => item.id}
            contentContainerStyle={s.listContent}
            renderItem={renderProvider}
            ListFooterComponent={<View style={s.bottomPad} />}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={s.emptyContainer}>
            <Ionicons name="cut-outline" size={56} color={colors.gray200} />
            <Text style={s.emptyText}>No saved providers</Text>
            <Text style={s.emptySubText}>Save your favourite home service providers here for quick access.</Text>
            <TouchableOpacity
              style={s.exploreBtn}
              onPress={() => router.push("/(tabs)/services")}
              activeOpacity={0.85}
            >
              <Text style={s.exploreBtnText}>Browse Home Services</Text>
            </TouchableOpacity>
          </View>
        )
      )}
    </View>
  );
}
