import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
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
import { SearchBar } from "@/components/SearchBar";
import { useApp } from "@/context/AppContext";
import { SALONS, SALON_CATEGORY_TAGS } from "@/data/salons";
import { HOME_SERVICE_PROVIDERS } from "@/data/homeServices";
import { useColors } from "@/hooks/useColors";
import { useSalons } from "@/hooks/useSalons";
import { useTranslation } from "@/hooks/useTranslation";

// Synonyms that get stripped from the query (location/intent fillers)
const FILLER_WORDS = [
  "near me", "nearby", "around me", "close to me", "in my area",
  "best", "top", "good", "any", "find me a", "find a", "find me", "find",
  "show me", "show", "i need", "i want", "looking for", "need a", "want a",
  "please", "a", "an", "the", "for", "to", "in", "at", "with", "and",
];

const KEYWORD_FILTERS: Record<string, string> = {
  "open now": "open",
  "open": "open",
  "right now": "open",
  "top rated": "top",
  "top-rated": "top",
  "highly rated": "top",
  "5 star": "top",
  "five star": "top",
  "near me": "near",
  "nearby": "near",
  "men": "male",
  "mens": "male",
  "male": "male",
  "for men": "male",
  "women": "female",
  "womens": "female",
  "female": "female",
  "for women": "female",
  "ladies": "female",
  "unisex": "unisex",
};

function smartParseQuery(raw: string): { keywords: string[]; autoFilter: string | null } {
  const lower = " " + raw.toLowerCase().trim() + " ";
  let detectedFilter: string | null = null;

  // Detect filter intent first (longest match wins)
  const sortedKeys = Object.keys(KEYWORD_FILTERS).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (lower.includes(" " + key + " ")) {
      detectedFilter = KEYWORD_FILTERS[key];
      break;
    }
  }

  // Strip filler + filter phrases
  let cleaned = lower;
  const allStripPhrases = [...sortedKeys, ...FILLER_WORDS]
    .sort((a, b) => b.length - a.length);
  for (const phrase of allStripPhrases) {
    cleaned = cleaned.replace(new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g"), " ");
  }

  const keywords = cleaned
    .split(/\s+/)
    .map((k) => k.trim())
    .filter((k) => k.length > 1);

  return { keywords, autoFilter: detectedFilter };
}

export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation();
  const { lastSalonCategory, setLastSalonCategory } = useApp();
  const { data: salonData } = useSalons();
  const allSalons = salonData ?? SALONS;
  const { category: incomingCategory } = useLocalSearchParams<{ category?: string }>();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeSalonCategory, setActiveSalonCategory] = useState<string>(incomingCategory ?? lastSalonCategory);
  const [sortBy] = useState("relevance");

  useEffect(() => {
    if (incomingCategory) {
      setActiveSalonCategory(incomingCategory);
      setLastSalonCategory(incomingCategory);
    }
  }, [incomingCategory]);

  useEffect(() => {
    if (!incomingCategory) {
      setActiveSalonCategory(lastSalonCategory);
    }
  }, [lastSalonCategory]);

  const handleSalonCategorySelect = (catId: string) => {
    setActiveSalonCategory(catId);
    setLastSalonCategory(catId);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const FILTERS = [
    { id: "all", label: t("filterAll") },
    { id: "open", label: t("filterOpenNow") },
    { id: "top", label: t("filterTopRated") },
    { id: "near", label: t("filterNearMe") },
    { id: "male", label: t("filterMale") },
    { id: "female", label: t("filterFemale") },
    { id: "unisex", label: t("filterUnisex") },
  ];

  const parsed = useMemo(() => smartParseQuery(query), [query]);
  const effectiveFilter = activeFilter !== "all" ? activeFilter : (parsed.autoFilter || "all");

  function matchesKeywords(haystack: string[]): boolean {
    if (parsed.keywords.length === 0) return true;
    const text = haystack.join(" ").toLowerCase();
    return parsed.keywords.every((k) => text.includes(k));
  }

  const filteredSalons = useMemo(() => {
    const tagFilter = activeSalonCategory !== "all" ? SALON_CATEGORY_TAGS[activeSalonCategory] : null;
    return allSalons.filter((salon) => {
      if (!matchesKeywords([salon.name, salon.area, ...salon.tags])) return false;
      if (tagFilter && !salon.tags.some((t) => t.toLowerCase() === tagFilter.toLowerCase())) return false;
      if (effectiveFilter === "open" && !salon.openNow) return false;
      if (effectiveFilter === "top" && salon.rating < 4.5) return false;
      if (effectiveFilter === "near" && parseFloat(salon.distance) > 2) return false;
      if (effectiveFilter === "male" && salon.gender !== "male") return false;
      if (effectiveFilter === "female" && salon.gender !== "female") return false;
      if (effectiveFilter === "unisex" && salon.gender !== "unisex") return false;
      return true;
    }).sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "distance") return parseFloat(a.distance) - parseFloat(b.distance);
      if (sortBy === "price") return a.priceTier.length - b.priceTier.length;
      return 0;
    });
  }, [allSalons, parsed, effectiveFilter, activeSalonCategory, sortBy]);

  const filteredProviders = useMemo(() => {
    return HOME_SERVICE_PROVIDERS.filter((p) =>
      matchesKeywords([p.name, p.location, p.categoryLabel, p.category, ...(p.tags || [])])
    );
  }, [parsed]);

  const showProviders = filteredProviders.length > 0 && (parsed.keywords.length > 0 || query.trim().length > 0);
  const totalResults = filteredSalons.length + (showProviders ? filteredProviders.length : 0);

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
    headerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
    title: { fontSize: 20, fontFamily: "Poppins_700Bold", color: colors.gray800, flex: 1 },
    sortBtn: {
      flexDirection: "row", alignItems: "center", gap: 4,
      backgroundColor: colors.gray50, borderRadius: 8,
      paddingHorizontal: 10, paddingVertical: 6,
      borderWidth: 1, borderColor: colors.border,
    },
    sortText: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.gray600 },
    filterList: { paddingHorizontal: 0, gap: 8 },
    filterChip: {
      borderWidth: 1, borderColor: colors.border, borderRadius: 20,
      paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.background,
    },
    filterChipSelected: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
    filterChipText: { fontSize: 13, fontFamily: "Poppins_500Medium", color: colors.gray800 },
    filterChipTextSelected: { color: colors.primaryDark },
    listContent: { padding: 16, gap: 12 },
    emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80 },
    emptyText: {
      fontSize: 16, fontFamily: "Poppins_600SemiBold",
      color: colors.gray800, marginTop: 16, marginBottom: 8,
    },
    emptySubText: {
      fontSize: 13, fontFamily: "Poppins_400Regular",
      color: colors.gray600, textAlign: "center", paddingHorizontal: 40,
    },
    resultCount: {
      fontSize: 13, fontFamily: "Poppins_400Regular",
      color: colors.gray600, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4,
    },
    smartHint: {
      flexDirection: "row", alignItems: "center", gap: 6,
      backgroundColor: colors.primary + "12",
      paddingHorizontal: 12, paddingVertical: 8,
      marginHorizontal: 16, marginTop: 10,
      borderRadius: 8,
    },
    smartHintText: { flex: 1, fontSize: 11, fontFamily: "Poppins_500Medium", color: colors.gray800 },
    smartHintBadge: {
      backgroundColor: colors.primary,
      paddingHorizontal: 7, paddingVertical: 2, borderRadius: 4,
    },
    smartHintBadgeText: { fontSize: 10, fontFamily: "Poppins_700Bold", color: "#fff" },
    sectionLabel: {
      fontSize: 13, fontFamily: "Poppins_700Bold", color: colors.gray800,
      paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8,
      flexDirection: "row", alignItems: "center", gap: 6,
    },
    providerRow: {
      flexDirection: "row", alignItems: "center", gap: 12,
      paddingVertical: 10, paddingHorizontal: 16,
      backgroundColor: colors.background,
      borderTopWidth: 1, borderTopColor: colors.gray100,
    },
    providerImg: { width: 56, height: 56, borderRadius: 12 },
    providerName: { fontSize: 14, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },
    providerCat: { fontSize: 11, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    providerMeta: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
    providerArea: { fontSize: 11, fontFamily: "Poppins_500Medium", color: colors.gray600 },
    providerRating: { flexDirection: "row", alignItems: "center", gap: 2 },
    providerRatingText: { fontSize: 11, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },
    bottomPad: { height: Platform.OS === "web" ? 118 : 80 + insets.bottom },
  });

  return (
    <View style={s.container}>
      <View style={s.header}>
        <View style={s.headerRow}>
          <Text style={s.title}>{t("explore")}</Text>
          <TouchableOpacity style={s.sortBtn} activeOpacity={0.8}>
            <Ionicons name="options-outline" size={14} color={colors.gray600} />
            <Text style={s.sortText}>{t("sort")}</Text>
          </TouchableOpacity>
        </View>
        <SearchBar value={query} onChangeText={setQuery} placeholder='Try "barber shop near me"' />
        <View style={{ marginTop: 12 }}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={FILTERS}
            keyExtractor={(item) => item.id}
            contentContainerStyle={s.filterList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[s.filterChip, activeFilter === item.id && s.filterChipSelected]}
                onPress={() => setActiveFilter(item.id)}
                activeOpacity={0.8}
              >
                <Text style={[s.filterChipText, activeFilter === item.id && s.filterChipTextSelected]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </View>

      {parsed.autoFilter && activeFilter === "all" && (
        <View style={s.smartHint}>
          <Ionicons name="sparkles" size={13} color={colors.primary} />
          <Text style={s.smartHintText}>
            Smart filter applied:
          </Text>
          <View style={s.smartHintBadge}>
            <Text style={s.smartHintBadgeText}>
              {FILTERS.find((f) => f.id === parsed.autoFilter)?.label || parsed.autoFilter}
            </Text>
          </View>
        </View>
      )}

      {totalResults > 0 ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 0 }}>
          <Text style={s.resultCount}>
            {totalResults} result{totalResults === 1 ? "" : "s"}
            {parsed.keywords.length > 0 ? ` for "${parsed.keywords.join(" ")}"` : ""}
          </Text>

          {filteredSalons.length > 0 && (
            <View>
              {showProviders && (
                <View style={s.sectionLabel}>
                  <Ionicons name="storefront" size={14} color={colors.gray800} />
                  <Text style={{ fontSize: 13, fontFamily: "Poppins_700Bold", color: colors.gray800 }}>
                    {"  "}Salons ({filteredSalons.length})
                  </Text>
                </View>
              )}
              <View style={s.listContent}>
                {filteredSalons.map((salon) => (
                  <SalonCard key={salon.id} salon={salon} />
                ))}
              </View>
            </View>
          )}

          {showProviders && (
            <View>
              <View style={s.sectionLabel}>
                <Ionicons name="home" size={14} color={colors.gray800} />
                <Text style={{ fontSize: 13, fontFamily: "Poppins_700Bold", color: colors.gray800 }}>
                  {"  "}Home Services ({filteredProviders.length})
                </Text>
              </View>
              {filteredProviders.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={s.providerRow}
                  activeOpacity={0.7}
                  onPress={() => router.push({ pathname: "/home-services/[id]", params: { id: p.id } } as any)}
                >
                  <Image source={p.coverImage} style={s.providerImg} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.providerName} numberOfLines={1}>{p.name}</Text>
                    <Text style={s.providerCat} numberOfLines={1}>{p.categoryLabel}</Text>
                    <View style={s.providerMeta}>
                      <Text style={s.providerArea}>{p.location}</Text>
                      <View style={s.providerRating}>
                        <Ionicons name="star" size={11} color="#F59E0B" />
                        <Text style={s.providerRatingText}>{p.rating}</Text>
                      </View>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.gray400} />
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={s.bottomPad} />
        </ScrollView>
      ) : (
        <View style={s.emptyContainer}>
          <Ionicons name="search-outline" size={56} color={colors.gray200} />
          <Text style={s.emptyText}>{t("noResultsFound")}</Text>
          <Text style={s.emptySubText}>{t("tryDifferentSearch")}</Text>
        </View>
      )}
    </View>
  );
}
