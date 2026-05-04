import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Dimensions,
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
import { SearchBar } from "@/components/SearchBar";
import { useApp } from "@/context/AppContext";
import { CATEGORIES, SALONS } from "@/data/salons";
import { HOME_SERVICE_CATEGORIES, HOME_SERVICE_PROVIDERS } from "@/data/homeServices";
import { useColors } from "@/hooks/useColors";
import { useSalons } from "@/hooks/useSalons";
import { useTranslation } from "@/hooks/useTranslation";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const HOME_CATEGORY_HIGHLIGHTS = HOME_SERVICE_CATEGORIES.filter((c) => c.id !== "all").slice(0, 6);

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, favorites, bookings, chatThreads } = useApp();
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [bannerIndex, setBannerIndex] = useState(0);
  const [discoveryMode, setDiscoveryMode] = useState<"nearby" | "services">("nearby");
  const bannerRef = useRef<FlatList>(null);

  const { data: salonData } = useSalons();
  const salonList = salonData ?? SALONS;

  const totalUnread = chatThreads.reduce((sum, th) => sum + th.unread, 0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const BANNERS: {
    id: string;
    image: any;
    title: string;
    subtitle: string;
    action: () => void;
    cta: string;
  }[] = [
    {
      id: "1",
      image: require("../../assets/images/salon-hero-1.png"),
      title: "Book Your Style",
      subtitle: "Up to 40% off at Blade & Co. this weekend",
      cta: "Book Now",
      action: () => router.push({ pathname: "/salon/[id]", params: { id: "1" } } as any),
    },
    {
      id: "2",
      image: require("../../assets/images/salon-hero-2.png"),
      title: "AI Hairstyle Studio",
      subtitle: "Find your perfect look with AI",
      cta: "Try It",
      action: () => router.push("/hairstyle-ai" as any),
    },
    {
      id: "3",
      image: require("../../assets/images/salon-hero-3.png"),
      title: "Bridal Packages",
      subtitle: "Look perfect on your special day at The Glamour Studio",
      cta: "Explore",
      action: () => router.push({ pathname: "/salon/[id]", params: { id: "2" } } as any),
    },
  ];

  const featuredHomeProviders = HOME_SERVICE_PROVIDERS.filter((p) => !!p.badge).slice(0, 3);

  const favoriteSalons = salonList.filter((s) => favorites.includes(s.id));
  const recentBookings = bookings.filter((b) => b.status === "completed").slice(0, 5);
  const recentSalonIds = [...new Set(recentBookings.map((b) => b.salonId))];
  const recentSalons = recentSalonIds.map((id) => salonList.find((s) => s.id === id)).filter(Boolean) as typeof salonList;

  const filteredSalons = selectedCategory === "all"
    ? salonList
    : salonList.filter((s) =>
        s.tags.some((tag) =>
          tag.toLowerCase().includes(
            CATEGORIES.find((c) => c.id === selectedCategory)?.label.toLowerCase() ?? ""
          )
        )
      );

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
    headerTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 14,
    },
    greeting: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    greetingName: { fontSize: 17, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    locationRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
    locationText: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    notifBtn: {
      width: 38, height: 38, borderRadius: 19,
      backgroundColor: colors.gray50, alignItems: "center", justifyContent: "center",
    },
    section: { paddingHorizontal: 16, marginTop: 20 },
    sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
    sectionTitle: { fontSize: 16, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },
    seeAll: { fontSize: 13, fontFamily: "Poppins_500Medium", color: colors.primary },
    banner: { width: SCREEN_WIDTH - 32, height: 160, borderRadius: 12, overflow: "hidden" },
    bannerImage: { width: "100%", height: "100%", resizeMode: "cover" },
    bannerOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.42)",
      flexDirection: "row",
      alignItems: "flex-end",
      padding: 14,
      gap: 10,
    },
    bannerTitle: { fontSize: 17, fontFamily: "Poppins_700Bold", color: "#fff" },
    bannerSub: { fontSize: 12, fontFamily: "Poppins_400Regular", color: "rgba(255,255,255,0.9)", marginTop: 2 },
    bannerCta: {
      flexDirection: "row", alignItems: "center", gap: 4,
      backgroundColor: "#fff",
      paddingHorizontal: 11, paddingVertical: 7,
      borderRadius: 16,
    },
    bannerCtaText: { fontSize: 12, fontFamily: "Poppins_600SemiBold", color: "#B44E1E" },
    dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 10 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gray200 },
    dotActive: { backgroundColor: colors.primary, width: 18 },
    categoryList: { paddingHorizontal: 16, gap: 8 },
    categoryChip: {
      flexDirection: "row", alignItems: "center", gap: 6,
      borderWidth: 1, borderColor: colors.border, borderRadius: 20,
      paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.background,
    },
    categoryChipSelected: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
    categoryChipText: { fontSize: 13, fontFamily: "Poppins_500Medium", color: colors.gray800 },
    categoryChipTextSelected: { color: colors.primaryDark },
    salonsList: { paddingHorizontal: 16, gap: 12 },
    bottomPad: { height: Platform.OS === "web" ? 118 : 80 + insets.bottom },
    homeBanner: {
      marginHorizontal: 16, borderRadius: 14, overflow: "hidden",
      height: 120, marginTop: 20,
    },
    homeBannerImage: { width: "100%", height: "100%", resizeMode: "cover" },
    homeBannerOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(180,78,30,0.78)",
      flexDirection: "row", alignItems: "center", padding: 16, gap: 14,
    },
    homeBannerIconCircle: {
      width: 52, height: 52, borderRadius: 26,
      backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center",
    },
    homeBannerText: { flex: 1 },
    homeBannerTitle: { fontSize: 16, fontFamily: "Poppins_700Bold", color: "#fff", marginBottom: 2 },
    homeBannerSub: { fontSize: 12, fontFamily: "Poppins_400Regular", color: "rgba(255,255,255,0.88)", lineHeight: 18 },
    homeBannerBtn: {
      backgroundColor: "#fff", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7,
    },
    homeBannerBtnText: { fontSize: 12, fontFamily: "Poppins_600SemiBold", color: "#B44E1E" },
    homeCategoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, paddingHorizontal: 16, marginTop: 16 },
    homeCategoryTile: {
      flexDirection: "row", alignItems: "center", gap: 8,
      width: (SCREEN_WIDTH - 32 - 10) / 2,
      backgroundColor: colors.background, borderRadius: 12, padding: 12,
      borderWidth: 1, borderColor: colors.gray100,
    },
    homeCategoryIcon: {
      width: 36, height: 36, borderRadius: 10,
      backgroundColor: colors.primaryLight, alignItems: "center", justifyContent: "center",
    },
    homeCategoryLabel: { flex: 1, fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.gray800 },
    featuredProviderCard: {
      backgroundColor: colors.background, borderRadius: 12, overflow: "hidden",
      borderWidth: 1, borderColor: colors.gray100, width: 180,
    },
    featuredProviderImage: { width: "100%", height: 100, resizeMode: "cover" },
    featuredProviderBody: { padding: 10 },
    featuredProviderName: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: colors.gray800, marginBottom: 2 },
    featuredProviderCat: { fontSize: 11, fontFamily: "Poppins_400Regular", color: colors.gray600, marginBottom: 4 },
    featuredProviderRating: { flexDirection: "row", alignItems: "center", gap: 3 },
    featuredProviderRatingText: { fontSize: 12, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },
    featuredBadge: {
      position: "absolute", top: 6, left: 6,
      backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2,
    },
    featuredBadgeText: { fontSize: 9, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    notifBadge: {
      position: "absolute", top: -2, right: -2,
      minWidth: 18, height: 18, borderRadius: 9,
      backgroundColor: colors.primary,
      alignItems: "center", justifyContent: "center",
      paddingHorizontal: 4,
      borderWidth: 2, borderColor: colors.background,
    },
    notifBadgeText: { fontSize: 10, fontFamily: "Poppins_700Bold", color: "#fff" },
    discoveryToggle: {
      flexDirection: "row", marginHorizontal: 16, marginTop: 16,
      backgroundColor: colors.gray100, borderRadius: 12, padding: 4,
    },
    discoveryBtn: {
      flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
      gap: 6, paddingVertical: 9, borderRadius: 9,
    },
    discoveryBtnActive: {
      backgroundColor: colors.background,
      shadowColor: "#000", shadowOpacity: 0.08, shadowOffset: { width: 0, height: 1 }, shadowRadius: 3, elevation: 2,
    },
    discoveryBtnText: { fontSize: 13, fontFamily: "Poppins_500Medium", color: colors.gray600 },
    discoveryBtnTextActive: { color: colors.primary, fontFamily: "Poppins_600SemiBold" },
    aiBanner: {
      marginHorizontal: 16, marginTop: 18, borderRadius: 16, overflow: "hidden",
      backgroundColor: "#1F2937",
    },
    aiBannerInner: {
      flexDirection: "row", alignItems: "center", padding: 14, gap: 12,
      position: "relative",
    },
    aiBannerSparkle1: {
      position: "absolute", top: 8, right: 12, opacity: 0.3,
    },
    aiBannerSparkle2: {
      position: "absolute", bottom: 10, right: 60, opacity: 0.2,
    },
    aiBannerIconWrap: {
      width: 56, height: 56, borderRadius: 16,
      backgroundColor: colors.primary,
      alignItems: "center", justifyContent: "center",
    },
    aiBannerTextWrap: { flex: 1 },
    aiBannerTag: {
      alignSelf: "flex-start",
      backgroundColor: "rgba(212,118,60,0.25)",
      paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
      marginBottom: 4,
    },
    aiBannerTagText: { fontSize: 9, fontFamily: "Poppins_700Bold", color: "#FFB088", letterSpacing: 0.5 },
    aiBannerTitle: { fontSize: 15, fontFamily: "Poppins_700Bold", color: "#fff", marginBottom: 2 },
    aiBannerSub: { fontSize: 11, fontFamily: "Poppins_400Regular", color: "rgba(255,255,255,0.75)" },
    aiBannerArrow: {
      width: 36, height: 36, borderRadius: 18,
      backgroundColor: "rgba(255,255,255,0.12)",
      alignItems: "center", justifyContent: "center",
    },
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t("goodMorning");
    if (hour < 17) return t("goodAfternoon");
    return t("goodEvening");
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <View style={s.headerTop}>
          <View>
            <Text style={s.greeting}>{getGreeting()}</Text>
            <Text style={s.greetingName}>{user?.name || "there"} 👋</Text>
            <View style={s.locationRow}>
              <Ionicons name="location" size={12} color={colors.primary} />
              <Text style={s.locationText}>{user?.city || "Mumbai"}</Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity style={s.notifBtn} onPress={() => router.push("/chat" as any)} activeOpacity={0.8}>
              <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.gray600} />
              {totalUnread > 0 && (
                <View style={s.notifBadge}>
                  <Text style={s.notifBadgeText}>{totalUnread > 9 ? "9+" : totalUnread}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={s.notifBtn} activeOpacity={0.8}>
              <Ionicons name="notifications-outline" size={22} color={colors.gray600} />
            </TouchableOpacity>
          </View>
        </View>
        <SearchBar value="" onChangeText={() => {}} onPress={() => router.push("/(tabs)/explore")} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Discovery Mode Toggle */}
        <View style={s.discoveryToggle}>
          <TouchableOpacity
            style={[s.discoveryBtn, discoveryMode === "nearby" && s.discoveryBtnActive]}
            onPress={() => setDiscoveryMode("nearby")}
            activeOpacity={0.85}
          >
            <Ionicons
              name="storefront"
              size={15}
              color={discoveryMode === "nearby" ? colors.primary : colors.gray600}
            />
            <Text style={[s.discoveryBtnText, discoveryMode === "nearby" && s.discoveryBtnTextActive]}>
              Shops Near Me
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.discoveryBtn, discoveryMode === "services" && s.discoveryBtnActive]}
            onPress={() => setDiscoveryMode("services")}
            activeOpacity={0.85}
          >
            <Ionicons
              name="home"
              size={15}
              color={discoveryMode === "services" ? colors.primary : colors.gray600}
            />
            <Text style={[s.discoveryBtnText, discoveryMode === "services" && s.discoveryBtnTextActive]}>
              At Home
            </Text>
          </TouchableOpacity>
        </View>

        {/* AI Hairstyle Banner */}
        <TouchableOpacity
          style={s.aiBanner}
          activeOpacity={0.9}
          onPress={() => router.push("/hairstyle-ai" as any)}
        >
          <View style={s.aiBannerInner}>
            <View style={s.aiBannerSparkle1}>
              <Ionicons name="sparkles" size={28} color="#fff" />
            </View>
            <View style={s.aiBannerSparkle2}>
              <Ionicons name="sparkles" size={18} color="#fff" />
            </View>
            <View style={s.aiBannerIconWrap}>
              <Ionicons name="sparkles" size={28} color="#fff" />
            </View>
            <View style={s.aiBannerTextWrap}>
              <View style={s.aiBannerTag}>
                <Text style={s.aiBannerTagText}>NEW · AI POWERED</Text>
              </View>
              <Text style={s.aiBannerTitle}>Try the AI Hairstyle Studio</Text>
              <Text style={s.aiBannerSub}>Upload a photo, get personalized style ideas</Text>
            </View>
            <View style={s.aiBannerArrow}>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </View>
          </View>
        </TouchableOpacity>

        <View style={{ marginTop: 16 }}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={discoveryMode === "nearby" ? CATEGORIES : HOME_SERVICE_CATEGORIES}
            keyExtractor={(item) => item.id}
            contentContainerStyle={s.categoryList}
            renderItem={({ item }) => {
              const active = discoveryMode === "nearby" && selectedCategory === item.id;
              return (
                <TouchableOpacity
                  style={[s.categoryChip, active && s.categoryChipSelected]}
                  onPress={() => {
                    if (discoveryMode === "nearby") {
                      setSelectedCategory(item.id);
                    } else {
                      router.push({ pathname: "/(tabs)/services", params: { category: item.id } } as any);
                    }
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={15}
                    color={active ? colors.primary : colors.gray600}
                  />
                  <Text style={[s.categoryChipText, active && s.categoryChipTextSelected]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>

        <View style={s.section}>
          <FlatList
            ref={bannerRef}
            data={BANNERS}
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              setBannerIndex(Math.round(e.nativeEvent.contentOffset.x / (SCREEN_WIDTH - 32)));
            }}
            renderItem={({ item }) => (
              <TouchableOpacity style={s.banner} activeOpacity={0.92} onPress={item.action}>
                <Image source={item.image} style={s.bannerImage} />
                <View style={s.bannerOverlay}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.bannerTitle}>{item.title}</Text>
                    <Text style={s.bannerSub}>{item.subtitle}</Text>
                  </View>
                  <View style={s.bannerCta}>
                    <Text style={s.bannerCtaText}>{item.cta}</Text>
                    <Ionicons name="arrow-forward" size={12} color="#B44E1E" />
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
          <View style={s.dots}>
            {BANNERS.map((_, i) => (
              <View key={i} style={[s.dot, i === bannerIndex && s.dotActive]} />
            ))}
          </View>
        </View>

        {/* ── Home Services Section ── */}
        {discoveryMode === "services" && (
        <>
        <TouchableOpacity
          style={s.homeBanner}
          activeOpacity={0.9}
          onPress={() => router.push("/(tabs)/services")}
        >
          <Image source={require("../../assets/images/salon-hero-3.png")} style={s.homeBannerImage} />
          <View style={s.homeBannerOverlay}>
            <View style={s.homeBannerIconCircle}>
              <Ionicons name="home" size={24} color="#fff" />
            </View>
            <View style={s.homeBannerText}>
              <Text style={s.homeBannerTitle}>Home Services</Text>
              <Text style={s.homeBannerSub}>Barber, Mehndi, Spa & more — at your doorstep</Text>
            </View>
            <View style={s.homeBannerBtn}>
              <Text style={s.homeBannerBtnText}>Explore</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={s.homeCategoryGrid}>
          {HOME_CATEGORY_HIGHLIGHTS.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={s.homeCategoryTile}
              activeOpacity={0.8}
              onPress={() => router.push({ pathname: "/(tabs)/services", params: { category: cat.id } } as any)}
            >
              <View style={s.homeCategoryIcon}>
                <Ionicons name={cat.icon as any} size={18} color={colors.primary} />
              </View>
              <Text style={s.homeCategoryLabel}>{cat.label}</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.gray400} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ marginTop: 20 }}>
          <View style={[s.sectionHeader, { paddingHorizontal: 16 }]}>
            <Text style={s.sectionTitle}>Featured at Home</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/services")}>
              <Text style={s.seeAll}>{t("seeAll")}</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={featuredHomeProviders}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={s.featuredProviderCard}
                activeOpacity={0.9}
                onPress={() => router.push({ pathname: "/home-services/[id]", params: { id: item.id } } as any)}
              >
                <Image source={item.coverImage} style={s.featuredProviderImage} />
                {item.badge && (
                  <View style={s.featuredBadge}>
                    <Text style={s.featuredBadgeText}>{item.badge}</Text>
                  </View>
                )}
                <View style={s.featuredProviderBody}>
                  <Text style={s.featuredProviderName} numberOfLines={1}>{item.name}</Text>
                  <Text style={s.featuredProviderCat} numberOfLines={1}>{item.categoryLabel}</Text>
                  <View style={s.featuredProviderRating}>
                    <Ionicons name="star" size={12} color="#F59E0B" />
                    <Text style={s.featuredProviderRatingText}>{item.rating}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
        </>
        )}
        {/* ── End Home Services Section ── */}

        {discoveryMode === "nearby" && favoriteSalons.length > 0 && (
          <View style={{ marginTop: 20 }}>
            <View style={[s.sectionHeader, { paddingHorizontal: 16 }]}>
              <Text style={s.sectionTitle}>{t("yourFavorites")}</Text>
              <TouchableOpacity onPress={() => router.push("/(tabs)/favorites")}>
                <Text style={s.seeAll}>{t("seeAll")}</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={favoriteSalons}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
              renderItem={({ item }) => <SalonCard salon={item} horizontal />}
            />
          </View>
        )}

        {discoveryMode === "nearby" && (
        <View style={[s.section, { marginBottom: 8 }]}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>{t("popularNearYou")}</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/explore")}>
              <Text style={s.seeAll}>{t("seeAll")}</Text>
            </TouchableOpacity>
          </View>
          <View style={s.salonsList}>
            {filteredSalons.map((salon) => (
              <SalonCard key={salon.id} salon={salon} />
            ))}
          </View>
        </View>
        )}

        {discoveryMode === "nearby" && recentSalons.length > 0 && (
          <View style={{ marginTop: 8 }}>
            <View style={[s.sectionHeader, { paddingHorizontal: 16 }]}>
              <Text style={s.sectionTitle}>{t("recentlyVisited")}</Text>
            </View>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={recentSalons}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
              renderItem={({ item }) => <SalonCard salon={item} horizontal />}
            />
          </View>
        )}

        <View style={s.bottomPad} />
      </ScrollView>
    </View>
  );
}
