import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useApp } from "@/context/AppContext";
import { HOME_SERVICE_PROVIDERS, PROVIDER_PHONES } from "@/data/homeServices";
import { SALONS } from "@/data/salons";
import { useColors } from "@/hooks/useColors";
import { supabase } from "@/lib/supabase";

interface Message {
  id: string;
  text: string;
  sender: "user" | "provider";
  time: string;
  status?: "sent" | "delivered" | "read";
}

function nowTime() {
  const d = new Date();
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

const QUICK_REPLIES = [
  "What are your timings?",
  "Do you have availability today?",
  "What are your charges?",
  "Where are you located?",
];

const BOT_REPLIES: Record<string, string> = {
  timings: "We're open from 9 AM to 9 PM, Monday through Sunday. Last appointment slot is at 8 PM.",
  availability: "Yes! We have a few slots open today. Would you like to book between 4 PM and 7 PM?",
  charges: "Our pricing varies by service. Most packages start at ₹300. Would you like a detailed price list?",
  location: "We're located in the heart of the city. You can find directions in the booking confirmation. We also offer at-home service!",
  default: [
    "Thank you for reaching out! Our team will get back to you shortly. 😊",
    "Sure, we can help you with that. Could you share more details?",
    "Great question! We typically respond within a few minutes during business hours.",
    "Of course! We have several options available. What works best for you?",
    "Thanks for your patience. A team member will assist you shortly.",
  ],
};

function rowToMessage(row: Record<string, unknown>): Message {
  return {
    id: row.id as string,
    text: row.text as string,
    sender: (row.sender_type as string) === "owner" ? "provider" : "user",
    time: new Date(row.created_at as string).toLocaleTimeString("en-IN", {
      hour: "2-digit", minute: "2-digit", hour12: true,
    }),
    status: "read",
  };
}

function getBotReply(userText: string, replyIndex: number): string {
  const lower = userText.toLowerCase();
  if (lower.includes("timing") || lower.includes("time") || lower.includes("hour") || lower.includes("open")) return BOT_REPLIES.timings;
  if (lower.includes("avail") || lower.includes("today") || lower.includes("tomorrow") || lower.includes("free")) return BOT_REPLIES.availability;
  if (lower.includes("price") || lower.includes("cost") || lower.includes("charge") || lower.includes("rate")) return BOT_REPLIES.charges;
  if (lower.includes("where") || lower.includes("locat") || lower.includes("address")) return BOT_REPLIES.location;
  const defaults = BOT_REPLIES.default as unknown as string[];
  return defaults[replyIndex % defaults.length];
}

function TypingDots({ color }: { color: string }) {
  const d1 = useSharedValue(0.3);
  const d2 = useSharedValue(0.3);
  const d3 = useSharedValue(0.3);

  useEffect(() => {
    d1.value = withRepeat(withSequence(withTiming(1, { duration: 400 }), withTiming(0.3, { duration: 400 })), -1, false);
    d2.value = withDelay(150, withRepeat(withSequence(withTiming(1, { duration: 400 }), withTiming(0.3, { duration: 400 })), -1, false));
    d3.value = withDelay(300, withRepeat(withSequence(withTiming(1, { duration: 400 }), withTiming(0.3, { duration: 400 })), -1, false));
  }, []);

  const s1 = useAnimatedStyle(() => ({ opacity: d1.value }));
  const s2 = useAnimatedStyle(() => ({ opacity: d2.value }));
  const s3 = useAnimatedStyle(() => ({ opacity: d3.value }));

  return (
    <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
      <Animated.View style={[{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }, s1]} />
      <Animated.View style={[{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }, s2]} />
      <Animated.View style={[{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }, s3]} />
    </View>
  );
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; name: string; type: string }>();
  const { user, upsertChatThread, markChatRead, session } = useApp();
  const listRef = useRef<FlatList>(null);

  const entityName = params.name || "Salon";
  const isProvider = params.type === "provider";

  const salon = !isProvider ? SALONS.find((sl) => sl.id === params.id) : undefined;
  const provider = isProvider ? HOME_SERVICE_PROVIDERS.find((p) => p.id === params.id) : undefined;

  const avatarImage = salon?.coverImage || provider?.coverImage;
  const phone = isProvider
    ? (params.id ? PROVIDER_PHONES[params.id] : undefined)
    : salon?.phone;
  const ownerLabel = isProvider
    ? (provider?.categoryLabel || "Service Pro")
    : "Shop Owner";
  const verified = true;

  const conversationId = React.useMemo(() => {
    if (!session) return null;
    return isProvider
      ? `provider_${params.id}_${session.user.id}`
      : `salon_${params.id}_${session.user.id}`;
  }, [params.id, isProvider, session]);

  const initialMessages: Message[] = [
    {
      id: "m0",
      text: `Hi ${user?.name?.split(" ")[0] || "there"}! 👋`,
      sender: "provider",
      time: nowTime(),
    },
    {
      id: "m1",
      text: `Welcome to ${entityName}. We're here to help you book the perfect appointment.`,
      sender: "provider",
      time: nowTime(),
    },
    {
      id: "m2",
      text: isProvider
        ? "Feel free to ask about our services, availability, or pricing 💬"
        : "Ask us anything about appointments, services, or pricing 💬",
      sender: "provider",
      time: nowTime(),
    },
  ];

  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const replyIndex = useRef(0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#ECE5DD" },
    header: {
      backgroundColor: colors.primary,
      paddingTop: topPad + 6,
      paddingHorizontal: 12,
      paddingBottom: 10,
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    backBtn: {
      width: 36, height: 36,
      alignItems: "center", justifyContent: "center",
    },
    avatarCircle: {
      width: 42, height: 42, borderRadius: 21,
      backgroundColor: "rgba(255,255,255,0.25)",
      alignItems: "center", justifyContent: "center",
      marginLeft: 4,
      overflow: "hidden",
      borderWidth: 2, borderColor: "rgba(255,255,255,0.6)",
    },
    avatarImage: { width: "100%", height: "100%" },
    avatarText: { fontSize: 16, fontFamily: "Poppins_700Bold", color: "#fff" },
    avatarBadge: {
      position: "absolute",
      bottom: -2, right: -2,
      backgroundColor: "#22C55E",
      borderRadius: 8, width: 14, height: 14,
      alignItems: "center", justifyContent: "center",
      borderWidth: 2, borderColor: colors.primary,
    },
    headerInfo: { flex: 1, marginLeft: 12 },
    headerNameRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    headerName: { fontSize: 15.5, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    headerStatusRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 1 },
    ownerBadge: {
      flexDirection: "row", alignItems: "center", gap: 3,
      backgroundColor: "rgba(255,255,255,0.18)",
      paddingHorizontal: 6, paddingVertical: 1,
      borderRadius: 6,
    },
    ownerBadgeText: {
      fontSize: 10, fontFamily: "Poppins_500Medium",
      color: "rgba(255,255,255,0.95)",
    },
    headerStatus: { fontSize: 11, fontFamily: "Poppins_400Regular", color: "rgba(255,255,255,0.85)" },
    headerActions: { flexDirection: "row", gap: 2 },
    headerIconBtn: {
      width: 36, height: 36, borderRadius: 18,
      alignItems: "center", justifyContent: "center",
    },
    chatBg: {
      flex: 1,
      backgroundColor: "#ECE5DD",
    },
    messageList: { flex: 1 },
    messageListContent: { paddingHorizontal: 10, paddingVertical: 12, gap: 2 },
    dateChipWrap: { alignItems: "center", marginVertical: 12 },
    dateChip: {
      backgroundColor: "rgba(225,245,254,0.92)",
      paddingHorizontal: 12, paddingVertical: 5,
      borderRadius: 8,
      shadowColor: "#000", shadowOpacity: 0.05,
      shadowOffset: { width: 0, height: 1 }, shadowRadius: 2,
    },
    dateChipText: {
      fontSize: 11, fontFamily: "Poppins_500Medium",
      color: "#5B6970", textTransform: "uppercase", letterSpacing: 0.5,
    },
    bubbleRow: { flexDirection: "row", paddingVertical: 1 },
    bubbleRowUser: { justifyContent: "flex-end" },
    bubbleRowProvider: { justifyContent: "flex-start" },
    bubble: {
      maxWidth: "78%",
      paddingHorizontal: 10, paddingTop: 6, paddingBottom: 18,
      shadowColor: "#000", shadowOpacity: 0.08,
      shadowOffset: { width: 0, height: 1 }, shadowRadius: 1.5,
      elevation: 1,
      position: "relative",
    },
    bubbleProvider: {
      backgroundColor: "#FFFFFF",
      borderRadius: 8,
      borderTopLeftRadius: 2,
      marginLeft: 4,
    },
    bubbleProviderTail: {
      backgroundColor: "#FFFFFF",
      borderTopLeftRadius: 8,
    },
    bubbleUser: {
      backgroundColor: "#DCF8C6",
      borderRadius: 8,
      borderTopRightRadius: 2,
      marginRight: 4,
    },
    bubbleUserTail: {
      backgroundColor: "#DCF8C6",
      borderTopRightRadius: 8,
    },
    bubbleText: {
      fontSize: 14.5, fontFamily: "Poppins_400Regular",
      color: "#1F2937", lineHeight: 20,
      paddingRight: 50,
    },
    metaRow: {
      position: "absolute",
      right: 8, bottom: 4,
      flexDirection: "row", alignItems: "center", gap: 3,
    },
    timeText: {
      fontSize: 10, fontFamily: "Poppins_400Regular",
      color: "#6B7280",
    },
    typingBubble: {
      backgroundColor: "#FFFFFF",
      borderRadius: 12, borderTopLeftRadius: 4,
      paddingHorizontal: 14, paddingVertical: 10,
      marginLeft: 4, maxWidth: "60%",
      shadowColor: "#000", shadowOpacity: 0.08,
      shadowOffset: { width: 0, height: 1 }, shadowRadius: 2, elevation: 1,
    },
    quickRepliesScroll: {
      paddingHorizontal: 12, paddingVertical: 8,
      flexDirection: "row", flexWrap: "wrap", gap: 8,
    },
    quickReplyChip: {
      backgroundColor: "rgba(255,255,255,0.95)",
      borderWidth: 1, borderColor: colors.primary,
      borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7,
    },
    quickReplyText: {
      fontSize: 12.5, fontFamily: "Poppins_500Medium", color: colors.primary,
    },
    inputBar: {
      backgroundColor: "#F5F5F5",
      paddingHorizontal: 8,
      paddingTop: 8,
      paddingBottom: (Platform.OS === "web" ? 12 : insets.bottom) + 8,
      flexDirection: "row", alignItems: "flex-end", gap: 8,
    },
    inputWrapper: {
      flex: 1, backgroundColor: "#FFFFFF",
      borderRadius: 24,
      paddingHorizontal: 12, paddingVertical: 4,
      flexDirection: "row", alignItems: "center", gap: 4,
      minHeight: 44,
      shadowColor: "#000", shadowOpacity: 0.04,
      shadowOffset: { width: 0, height: 1 }, shadowRadius: 2, elevation: 1,
    },
    iconBtnSmall: {
      width: 32, height: 32, alignItems: "center", justifyContent: "center",
    },
    input: {
      flex: 1, fontSize: 15, fontFamily: "Poppins_400Regular",
      color: "#1F2937", paddingVertical: 8,
      maxHeight: 100, minHeight: 32,
    },
    sendBtn: {
      width: 46, height: 46, borderRadius: 23,
      backgroundColor: colors.primary,
      alignItems: "center", justifyContent: "center",
      shadowColor: colors.primary, shadowOpacity: 0.3,
      shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 3,
    },
    sendBtnDisabled: { backgroundColor: "#A0A0A0", shadowOpacity: 0 },
  });

  const scrollToEnd = () => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
  };

  useEffect(() => {
    scrollToEnd();
  }, [messages, isTyping]);

  // Mark thread as read on open
  useEffect(() => {
    if (params.id) markChatRead(params.id);
  }, [params.id, markChatRead]);

  // Load history from Supabase and subscribe to realtime
  useEffect(() => {
    if (!conversationId) return;

    supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (data && data.length > 0) {
          setMessages((data as Record<string, unknown>[]).map(rowToMessage));
          setShowQuickReplies(false);
        }
      });

    const channel = supabase
      .channel(`cust_chat_${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          const msg = rowToMessage(payload.new as Record<string, unknown>);
          if (msg.sender !== "user") {
            setMessages((prev) => [...prev, msg]);
            setIsTyping(false);
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [conversationId]);

  // Persist last message to chat thread list
  useEffect(() => {
    if (!params.id || messages.length === 0) return;
    const last = messages[messages.length - 1];
    upsertChatThread({
      entityId: params.id,
      entityType: isProvider ? "provider" : "salon",
      name: entityName,
      lastMessage: last.text,
      lastTime: Date.now(),
      unread: 0,
    });
  }, [messages.length]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setShowQuickReplies(false);

    const userMsg: Message = {
      id: `u${Date.now()}`,
      text: trimmed,
      sender: "user",
      time: nowTime(),
      status: "sent",
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");

    if (session && conversationId) {
      // Write to Supabase — owner will reply via manager app
      supabase
        .from("messages")
        .insert({
          conversation_id: conversationId,
          sender_id: session.user.id,
          sender_type: "customer",
          text: trimmed,
        })
        .then(({ error }) => {
          if (!error) {
            setMessages((prev) =>
              prev.map((m) => (m.id === userMsg.id ? { ...m, status: "delivered" } : m))
            );
          }
        });
    } else {
      // Bot simulation fallback (no session)
      setTimeout(() => {
        setMessages((prev) => prev.map((m) => (m.id === userMsg.id ? { ...m, status: "delivered" } : m)));
      }, 400);

      setTimeout(() => setIsTyping(true), 700);

      setTimeout(() => {
        setIsTyping(false);
        setMessages((prev) => prev.map((m) => (m.id === userMsg.id ? { ...m, status: "read" } : m)));
        const reply = getBotReply(trimmed, replyIndex.current);
        replyIndex.current += 1;
        const providerMsg: Message = {
          id: `p${Date.now()}`,
          text: reply,
          sender: "provider",
          time: nowTime(),
        };
        setMessages((prev) => [...prev, providerMsg]);
      }, 1800);
    }
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const isUser = item.sender === "user";
    const prev = messages[index - 1];
    const isFirstInGroup = !prev || prev.sender !== item.sender;

    return (
      <Animated.View entering={FadeIn.duration(180)}>
        <View style={[s.bubbleRow, isUser ? s.bubbleRowUser : s.bubbleRowProvider]}>
          <View
            style={[
              s.bubble,
              isUser ? s.bubbleUser : s.bubbleProvider,
              !isFirstInGroup && (isUser ? s.bubbleUserTail : s.bubbleProviderTail),
            ]}
          >
            <Text style={s.bubbleText}>{item.text}</Text>
            <View style={s.metaRow}>
              <Text style={s.timeText}>{item.time}</Text>
              {isUser && (
                <Ionicons
                  name={item.status === "read" ? "checkmark-done" : item.status === "delivered" ? "checkmark-done" : "checkmark"}
                  size={14}
                  color={item.status === "read" ? "#3B82F6" : "#6B7280"}
                />
              )}
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View>
          <View style={s.avatarCircle}>
            {avatarImage ? (
              <Image source={avatarImage} style={s.avatarImage} />
            ) : (
              <Text style={s.avatarText}>{entityName[0]}</Text>
            )}
          </View>
          <View style={s.avatarBadge}>
            <Ionicons name="storefront" size={8} color="#fff" />
          </View>
        </View>
        <View style={s.headerInfo}>
          <View style={s.headerNameRow}>
            <Text style={s.headerName} numberOfLines={1}>{entityName}</Text>
            {verified && <Ionicons name="checkmark-circle" size={14} color="#3DD9EB" />}
          </View>
          <View style={s.headerStatusRow}>
            <View style={s.ownerBadge}>
              <Ionicons name="person" size={9} color="#fff" />
              <Text style={s.ownerBadgeText}>{ownerLabel}</Text>
            </View>
            <Text style={s.headerStatus}>· {isTyping ? "typing..." : "Active now"}</Text>
          </View>
        </View>
        <View style={s.headerActions}>
          {phone && (
            <TouchableOpacity
              style={s.headerIconBtn}
              onPress={() => Linking.openURL(`tel:${phone.replace(/\s/g, "")}`)}
              activeOpacity={0.7}
            >
              <Ionicons name="call" size={20} color="#fff" />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={s.headerIconBtn} activeOpacity={0.7}>
            <Ionicons name="ellipsis-vertical" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={s.chatBg}>
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(m) => m.id}
            style={s.messageList}
            contentContainerStyle={s.messageListContent}
            renderItem={renderMessage}
            ListHeaderComponent={
              <View style={s.dateChipWrap}>
                <View style={s.dateChip}>
                  <Text style={s.dateChipText}>Today</Text>
                </View>
              </View>
            }
            ListFooterComponent={
              <>
                {isTyping && (
                  <Animated.View entering={FadeInDown.duration(200)} style={[s.bubbleRow, s.bubbleRowProvider]}>
                    <View style={s.typingBubble}>
                      <TypingDots color="#9CA3AF" />
                    </View>
                  </Animated.View>
                )}
              </>
            }
            showsVerticalScrollIndicator={false}
          />

          {showQuickReplies && messages.length <= 3 && (
            <Animated.View entering={FadeInDown.delay(400)} style={s.quickRepliesScroll}>
              {QUICK_REPLIES.map((q) => (
                <TouchableOpacity
                  key={q}
                  style={s.quickReplyChip}
                  onPress={() => sendMessage(q)}
                  activeOpacity={0.8}
                >
                  <Text style={s.quickReplyText}>{q}</Text>
                </TouchableOpacity>
              ))}
            </Animated.View>
          )}
        </View>

        <View style={s.inputBar}>
          <View style={s.inputWrapper}>
            <TouchableOpacity style={s.iconBtnSmall} activeOpacity={0.7}>
              <Ionicons name="happy-outline" size={22} color="#6B7280" />
            </TouchableOpacity>
            <TextInput
              style={s.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Message"
              placeholderTextColor="#9CA3AF"
              multiline
              onSubmitEditing={() => sendMessage(inputText)}
              returnKeyType="send"
              blurOnSubmit={false}
            />
            <TouchableOpacity style={s.iconBtnSmall} activeOpacity={0.7}>
              <Ionicons name="attach" size={22} color="#6B7280" />
            </TouchableOpacity>
            <TouchableOpacity style={s.iconBtnSmall} activeOpacity={0.7}>
              <Ionicons name="camera-outline" size={22} color="#6B7280" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[s.sendBtn, !inputText.trim() && s.sendBtnDisabled]}
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim()}
            activeOpacity={0.85}
          >
            <Ionicons name={inputText.trim() ? "send" : "mic"} size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
