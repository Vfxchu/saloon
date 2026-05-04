import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useApp } from "@/context/AppContext";
import { HOME_SERVICE_PROVIDERS } from "@/data/homeServices";
import { SALONS } from "@/data/salons";
import { useColors } from "@/hooks/useColors";

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function ChatListScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { chatThreads } = useApp();

  const threads = useMemo(() => {
    return chatThreads.map((th) => {
      const entity = th.entityType === "salon"
        ? SALONS.find((s) => s.id === th.entityId)
        : HOME_SERVICE_PROVIDERS.find((p) => p.id === th.entityId);
      return { ...th, image: entity?.coverImage, subtitle: th.entityType === "salon" ? "Shop Owner" : ((entity as any)?.categoryLabel || "Service Pro") };
    });
  }, [chatThreads]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const totalUnread = chatThreads.reduce((sum, th) => sum + th.unread, 0);

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      backgroundColor: colors.background,
      paddingTop: topPad + 8,
      paddingHorizontal: 16,
      paddingBottom: 14,
      borderBottomWidth: 1, borderBottomColor: colors.gray100,
      flexDirection: "row", alignItems: "center", gap: 12,
    },
    backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
    title: { fontSize: 20, fontFamily: "Poppins_700Bold", color: colors.gray800, flex: 1 },
    subtitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    countText: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.gray600 },
    countBadge: {
      backgroundColor: colors.primary,
      borderRadius: 10, paddingHorizontal: 7, paddingVertical: 1,
    },
    countBadgeText: { fontSize: 11, fontFamily: "Poppins_700Bold", color: "#fff" },
    threadRow: {
      flexDirection: "row", alignItems: "center",
      paddingHorizontal: 16, paddingVertical: 12,
      gap: 12,
      borderBottomWidth: 1, borderBottomColor: colors.gray100,
      backgroundColor: colors.background,
    },
    avatarWrap: { position: "relative" },
    avatar: {
      width: 54, height: 54, borderRadius: 27,
      backgroundColor: colors.gray100,
      alignItems: "center", justifyContent: "center",
      overflow: "hidden",
    },
    avatarImg: { width: "100%", height: "100%" },
    avatarText: { fontSize: 20, fontFamily: "Poppins_700Bold", color: colors.primary },
    shopBadge: {
      position: "absolute", bottom: 0, right: 0,
      width: 18, height: 18, borderRadius: 9,
      backgroundColor: "#22C55E",
      alignItems: "center", justifyContent: "center",
      borderWidth: 2, borderColor: colors.background,
    },
    threadBody: { flex: 1, gap: 3 },
    threadTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    threadName: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: colors.gray800, flex: 1, marginRight: 8 },
    threadTime: { fontSize: 11, fontFamily: "Poppins_400Regular", color: colors.gray400 },
    threadTimeUnread: { color: colors.primary, fontFamily: "Poppins_600SemiBold" },
    threadMetaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    threadSubtitle: {
      fontSize: 10, fontFamily: "Poppins_500Medium",
      color: colors.primary,
      backgroundColor: colors.primary + "15",
      paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4,
    },
    threadBottomRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 2 },
    threadMessage: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600, flex: 1, marginRight: 8 },
    threadMessageUnread: { color: colors.gray800, fontFamily: "Poppins_500Medium" },
    unreadBadge: {
      backgroundColor: colors.primary,
      borderRadius: 10, minWidth: 20, height: 20,
      paddingHorizontal: 6,
      alignItems: "center", justifyContent: "center",
    },
    unreadBadgeText: { fontSize: 11, fontFamily: "Poppins_700Bold", color: "#fff" },
    emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 12 },
    emptyIconCircle: {
      width: 88, height: 88, borderRadius: 44,
      backgroundColor: colors.primary + "12",
      alignItems: "center", justifyContent: "center",
      marginBottom: 8,
    },
    emptyTitle: { fontSize: 18, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    emptySub: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600, textAlign: "center", lineHeight: 20 },
    emptyBtn: {
      backgroundColor: colors.primary, borderRadius: 24,
      paddingHorizontal: 22, paddingVertical: 11, marginTop: 6,
    },
    emptyBtnText: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: "#fff" },
  });

  function openThread(t: typeof threads[number]) {
    router.push({
      pathname: "/chat/[id]",
      params: { id: t.entityId, name: t.name, type: t.entityType },
    } as any);
  }

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.gray800} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Chats</Text>
          <View style={s.subtitleRow}>
            <Text style={s.countText}>{chatThreads.length} conversation{chatThreads.length === 1 ? "" : "s"}</Text>
            {totalUnread > 0 && (
              <View style={s.countBadge}>
                <Text style={s.countBadgeText}>{totalUnread} new</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {threads.length === 0 ? (
        <View style={s.emptyContainer}>
          <View style={s.emptyIconCircle}>
            <Ionicons name="chatbubbles" size={42} color={colors.primary} />
          </View>
          <Text style={s.emptyTitle}>No chats yet</Text>
          <Text style={s.emptySub}>
            Start a conversation by tapping the chat button on any salon or home service provider.
          </Text>
          <TouchableOpacity style={s.emptyBtn} onPress={() => router.push("/(tabs)" as any)} activeOpacity={0.85}>
            <Text style={s.emptyBtnText}>Browse Salons</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={threads}
          keyExtractor={(t) => t.id}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 40).duration(220)}>
              <TouchableOpacity style={s.threadRow} activeOpacity={0.7} onPress={() => openThread(item)}>
                <View style={s.avatarWrap}>
                  <View style={s.avatar}>
                    {item.image ? (
                      <Image source={item.image} style={s.avatarImg} />
                    ) : (
                      <Text style={s.avatarText}>{item.name[0]}</Text>
                    )}
                  </View>
                  <View style={s.shopBadge}>
                    <Ionicons name="storefront" size={10} color="#fff" />
                  </View>
                </View>
                <View style={s.threadBody}>
                  <View style={s.threadTopRow}>
                    <Text style={s.threadName} numberOfLines={1}>{item.name}</Text>
                    <Text style={[s.threadTime, item.unread > 0 && s.threadTimeUnread]}>
                      {timeAgo(item.lastTime)}
                    </Text>
                  </View>
                  <View style={s.threadMetaRow}>
                    <Text style={s.threadSubtitle}>{item.subtitle}</Text>
                  </View>
                  <View style={s.threadBottomRow}>
                    <Text
                      style={[s.threadMessage, item.unread > 0 && s.threadMessageUnread]}
                      numberOfLines={1}
                    >
                      {item.lastMessage}
                    </Text>
                    {item.unread > 0 && (
                      <View style={s.unreadBadge}>
                        <Text style={s.unreadBadgeText}>{item.unread}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>
          )}
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
