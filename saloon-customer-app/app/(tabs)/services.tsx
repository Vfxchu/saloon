import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SearchBar } from "@/components/SearchBar";
import { useApp } from "@/context/AppContext";
import { HOME_SERVICE_CATEGORIES, HOME_SERVICE_PROVIDERS, PROVIDER_PHONES, HomeServiceCategory } from "@/data/homeServices";
import { useColors } from "@/hooks/useColors";

export default function ServicesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { homeServiceFavorites, toggleHomeServiceFavorite, lastHomeServiceCategory, setLastHomeServiceCategory } = useApp();

  const { category: incomingCategory } = useLocalSearchParams<{ category?: string }>();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<HomeServiceCategory | "all">(
    (incomingCategory as HomeServiceCategory | "all") ?? lastHomeServiceCategory
  );

  useEffect(() => {
    if (incomingCategory) {
      setActiveCategory(incomingCategory as HomeServiceCategory | "all");
    }
  }, [incomingCategory]);

  useEffect(() => {
    if (!incomingCategory) {
      setActiveCategory(lastHomeServiceCategory);
    }
  }, [lastHomeServiceCategory]);

  const handleCategorySelect = (catId: HomeServiceCategory | "all") => {
    setActiveCategory(catId);
    setLastHomeServiceCategory(catId);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = HOME_SERVICE_PROVIDERS.filter((p) => {
    if (activeCategory !== "all" && p.category !== activeCategory) return false;
    if (query) {
      const q = query.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.tags.some((tag) => tag.includes(q))
      );
    }
    return true;
  });

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.gray50 },
    header: {
      backgroundColor: colors.background,
      paddingTop: topPad + 8,
      paddingHorizontal: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.gray100,
    },
    headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
    title: { fontSize: 22, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    heroBanner: {
      margin: 16, borderRadius: 14, overflow: "hidden", height: 130,
    },
    heroBannerImage: { width: "100%", height: "100%", resizeMode: "cover" },
    heroBannerOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(180,78,30,0.78)",
      padding: 16, justifyContent: "flex-end",
    },
    heroBannerTitle: { fontSize: 18, fontFamily: "Poppins_700Bold", color: "#fff", marginBottom: 4 },
    heroBannerSub: { fontSize: 13, fontFamily: "Poppins_400Regular", color: "rgba(255,255,255,0.9)" },
    categoryBar: { paddingHorizontal: 16, paddingVertical: 4 },
    categoryChip: {
      flexDirection: "row", alignItems: "center", gap: 6,
      borderWidth: 1, borderColor: colors.border, borderRadius: 20,
      paddingHorizontal: 12, paddingVertical: 8, backgroundColor: colors.background,
      marginRight: 8,
    },
    categoryChipActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
    categoryChipText: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.gray800 },
    categoryChipTextActive: { color: colors.primaryDark },
    resultText: {
      fontSize: 12, fontFamily: "Poppins_400Regular",
      color: colors.gray600, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4,
    },
    card: {
      backgroundColor: colors.background, borderRadius: 14, marginHorizontal: 16,
      marginBottom: 12, overflow: "hidden",
      borderWidth: 1, borderColor: colors.gray100,
      shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
    },
    cardImage: { width: "100%", height: 140, resizeMode: "cover" },
    cardImageOverlay: {
      ...StyleSheet.absoluteFillObject,
      top: 0, left: 0, right: 0, height: 140,
      backgroundColor: "rgba(0,0,0,0.18)",
    },
    badgePill: {
      position: "absolute", top: 10, left: 10,
      backgroundColor: colors.primary, borderRadius: 10,
      paddingHorizontal: 8, paddingVertical: 3,
    },
    badgeText: { fontSize: 10, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    heartBtn: {
      position: "absolute", top: 10, right: 10,
      width: 32, height: 32, borderRadius: 16,
      backgroundColor: "rgba(0,0,0,0.4)", alignItems: "center", justifyContent: "center",
    },
    cardBody: { padding: 12 },
    cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 },
    providerName: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: colors.gray800, flex: 1, marginRight: 8 },
    ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
    ratingText: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },
    reviewCount: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray400 },
    categoryBadge: {
      alignSelf: "flex-start", backgroundColor: colors.gray50,
      borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 6,
      borderWidth: 1, borderColor: colors.gray100,
    },
    categoryBadgeText: { fontSize: 11, fontFamily: "Poppins_500Medium", color: colors.gray600 },
    metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 10 },
    metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
    metaText: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    cardFooter: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center",
      borderTopWidth: 1, borderTopColor: colors.gray100, paddingTop: 10,
    },
    actionRow: { flexDirection: "row", gap: 8 },
    iconBtn: {
      width: 36, height: 36, borderRadius: 18,
      backgroundColor: colors.gray50, borderWidth: 1, borderColor: colors.gray100,
      alignItems: "center", justifyContent: "center",
    },
    priceText: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    priceAmount: { fontSize: 16, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    bookBtn: {
      backgroundColor: colors.primary, borderRadius: 18,
      paddingHorizontal: 16, paddingVertical: 8,
    },
    bookBtnText: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 60 },
    emptyText: { fontSize: 15, fontFamily: "Poppins_500Medium", color: colors.gray600, marginTop: 12 },
    bottomPad: { height: Platform.OS === "web" ? 118 : 80 + insets.bottom },
  });

  const renderProvider = ({ item }: { item: typeof HOME_SERVICE_PROVIDERS[0] }) => {
    const isFav = homeServiceFavorites.includes(item.id);
    const phone = PROVIDER_PHONES[item.id];
    return (
      <TouchableOpacity
        style={s.card}
        onPress={() => router.push({ pathname: "/home-services/[id]", params: { id: item.id } } as any)}
        activeOpacity={0.9}
      >
        <View style={{ position: "relative" }}>
          <Image source={item.coverImage} style={s.cardImage} />
          <View style={s.cardImageOverlay} />
          {item.badge && (
            <View style={s.badgePill}>
              <Text style={s.badgeText}>{item.badge}</Text>
            </View>
          )}
          <TouchableOpacity
            style={s.heartBtn}
            onPress={() => toggleHomeServiceFavorite(item.id)}
            activeOpacity={0.8}
          >
            <Ionicons name={isFav ? "heart" : "heart-outline"} size={16} color={isFav ? "#EF4444" : "#fff"} />
          </TouchableOpacity>
        </View>
        <View style={s.cardBody}>
          <View style={s.categoryBadge}>
            <Text style={s.categoryBadgeText}>{item.categoryLabel}</Text>
          </View>
          <View style={s.cardTop}>
            <Text style={s.providerName}>{item.name}</Text>
            <View style={s.ratingRow}>
              <Ionicons name="star" size={13} color="#F59E0B" />
              <Text style={s.ratingText}>{item.rating}</Text>
              <Text style={s.reviewCount}>({item.reviewCount})</Text>
            </View>
          </View>
          <View style={s.metaRow}>
            <View style={s.metaItem}>
              <Ionicons name="location-outline" size={13} color={colors.gray400} />
              <Text style={s.metaText}>{item.location}</Text>
            </View>
            <View style={s.metaItem}>
              <Ionicons name="time-outline" size={13} color={colors.gray400} />
              <Text style={s.metaText}>{item.experience} exp.</Text>
            </View>
          </View>
          <View style={s.cardFooter}>
            <View>
              <Text style={s.priceText}>Starting from</Text>
              <Text style={s.priceAmount}>₹{item.basePrice}</Text>
            </View>
            <View style={s.actionRow}>
              {phone && (
                <TouchableOpacity
                  style={s.iconBtn}
                  onPress={() => Linking.openURL(`tel:${phone.replace(/\s/g, "")}`)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="call-outline" size={16} color={colors.primary} />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={s.iconBtn}
                onPress={() =>
                  router.push({
                    pathname: "/chat/[id]" as any,
                    params: { id: item.id, name: item.name, type: "provider" },
                  })
                }
                activeOpacity={0.8}
              >
                <Ionicons name="chatbubble-outline" size={16} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={s.bookBtn}
                onPress={() => router.push({ pathname: "/home-services/[id]", params: { id: item.id } } as any)}
                activeOpacity={0.85}
              >
                <Text style={s.bookBtnText}>Book</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <View style={s.headerRow}>
          <Text style={s.title}>Home Services</Text>
        </View>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search barbers, mehndi, spa..." />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            <View style={s.heroBanner}>
              <Image source={require("../../assets/images/salon-hero-2.png")} style={s.heroBannerImage} />
              <View style={s.heroBannerOverlay}>
                <Text style={s.heroBannerTitle}>Beauty & Wellness at Home</Text>
                <Text style={s.heroBannerSub}>Certified professionals. Doorstep service.</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.categoryBar}>
              {HOME_SERVICE_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[s.categoryChip, activeCategory === cat.id && s.categoryChipActive]}
                  onPress={() => handleCategorySelect(cat.id as any)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={cat.icon as any}
                    size={14}
                    color={activeCategory === cat.id ? colors.primary : colors.gray600}
                  />
                  <Text style={[s.categoryChipText, activeCategory === cat.id && s.categoryChipTextActive]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={s.resultText}>{filtered.length} provider{filtered.length !== 1 ? "s" : ""} available</Text>
          </>
        }
        renderItem={renderProvider}
        ListEmptyComponent={
          <View style={s.emptyContainer}>
            <Ionicons name="search-outline" size={48} color={colors.gray200} />
            <Text style={s.emptyText}>No providers found</Text>
          </View>
        }
        ListFooterComponent={<View style={s.bottomPad} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
