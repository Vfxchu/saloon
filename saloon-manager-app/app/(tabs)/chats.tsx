import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import type { Conversation, ChatMessage } from "@/context/AppContext";

export default function ChatsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { conversations, addMessage, markConversationRead } = useApp();
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messageText, setMessageText] = useState("");
  const flatRef = useRef<FlatList>(null);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  const totalUnread = conversations.reduce((a, c) => a + c.unreadCount, 0);

  const sendMessage = () => {
    if (!messageText.trim() || !activeConv) return;
    const msg: ChatMessage = {
      id: Date.now().toString(),
      senderId: "owner",
      text: messageText.trim(),
      timestamp: Date.now(),
    };
    addMessage(activeConv.id, msg);
    setMessageText("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    const h = d.getHours();
    const m = d.getMinutes();
    const ampm = h >= 12 ? "PM" : "AM";
    return `${h % 12 || 12}:${m.toString().padStart(2, "0")} ${ampm}`;
  };

  if (activeConv) {
    const conv = conversations.find((c) => c.id === activeConv.id) ?? activeConv;
    const QUICK_REPLIES = [
      "On my way!",
      "Running 10 min late",
      "See you soon!",
      "Please be on time",
      "Need to reschedule",
    ];

    return (
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <View
          style={[
            styles.chatHeader,
            {
              paddingTop: topPad,
              backgroundColor: colors.card,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <TouchableOpacity onPress={() => setActiveConv(null)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather name="arrow-left" size={22} color={colors.gray700} />
          </TouchableOpacity>
          <View style={styles.chatHeaderInfo}>
            <Text style={[styles.chatHeaderName, { color: colors.gray800 }]}>{conv.customerName}</Text>
            <Text style={[styles.chatHeaderSub, { color: colors.gray500 }]}>{conv.bookingContext}</Text>
          </View>
          <TouchableOpacity hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather name="phone" size={20} color={colors.gray600} />
          </TouchableOpacity>
        </View>

        <FlatList
          ref={flatRef}
          data={conv.messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: msg }) => {
            const isOwner = msg.senderId === "owner";
            return (
              <View style={[styles.msgRow, isOwner && styles.msgRowOwner]}>
                <View
                  style={[
                    styles.bubble,
                    {
                      backgroundColor: isOwner ? colors.primaryLight : colors.gray100,
                      borderBottomRightRadius: isOwner ? 4 : 14,
                      borderBottomLeftRadius: isOwner ? 14 : 4,
                    },
                  ]}
                >
                  <Text style={[styles.bubbleText, { color: colors.gray800 }]}>{msg.text}</Text>
                  <Text style={[styles.bubbleTime, { color: colors.gray400 }]}>
                    {formatTime(msg.timestamp)}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        <View style={{ paddingHorizontal: 12, marginBottom: 6 }}>
          <FlatList
            horizontal
            data={QUICK_REPLIES}
            keyExtractor={(i) => i}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => setMessageText(item)}
                style={[styles.quickReply, { borderColor: colors.border, backgroundColor: colors.card }]}
              >
                <Text style={[styles.quickReplyText, { color: colors.gray700 }]}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </View>

        <View
          style={[
            styles.inputBar,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: botPad + 8,
            },
          ]}
        >
          <TextInput
            value={messageText}
            onChangeText={setMessageText}
            placeholder="Type a message..."
            placeholderTextColor={colors.gray400}
            multiline
            style={[
              styles.messageInput,
              {
                backgroundColor: colors.gray100,
                color: colors.gray800,
                borderRadius: 20,
              },
            ]}
          />
          <TouchableOpacity
            onPress={sendMessage}
            disabled={!messageText.trim()}
            style={[
              styles.sendBtn,
              {
                backgroundColor: messageText.trim() ? colors.primary : colors.gray200,
              },
            ]}
          >
            <Feather name="send" size={16} color={messageText.trim() ? "#fff" : colors.gray400} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { color: colors.gray800 }]}>Chats</Text>
          {totalUnread > 0 && (
            <View style={[styles.totalBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.totalBadgeText}>{totalUnread}</Text>
            </View>
          )}
        </View>
      </View>

      {conversations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.gray100 }]}>
            <Feather name="message-circle" size={40} color={colors.gray300} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.gray700 }]}>No conversations yet</Text>
          <Text style={[styles.emptySub, { color: colors.gray500 }]}>
            Chats appear here when customers message you about their bookings
          </Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingBottom: botPad + 80 }}
          ItemSeparatorComponent={() => (
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
          )}
          renderItem={({ item: conv }) => (
            <TouchableOpacity
              onPress={() => {
                setActiveConv(conv);
                markConversationRead(conv.id);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              activeOpacity={0.7}
              style={[styles.convRow, { backgroundColor: colors.card }]}
            >
              <View style={[styles.convAvatar, { backgroundColor: colors.primaryLight }]}>
                <Text style={[styles.convAvatarText, { color: colors.primary }]}>
                  {conv.customerName.charAt(0)}
                </Text>
              </View>
              <View style={styles.convInfo}>
                <View style={styles.convTopRow}>
                  <Text style={[styles.convName, { color: colors.gray800 }]}>{conv.customerName}</Text>
                  <Text style={[styles.convTime, { color: colors.gray400 }]}>
                    {formatTime(conv.messages[conv.messages.length - 1]?.timestamp ?? Date.now())}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.convPreview,
                    {
                      color: conv.unreadCount > 0 ? colors.gray700 : colors.gray500,
                      fontFamily: conv.unreadCount > 0 ? "Poppins_500Medium" : "Poppins_400Regular",
                    },
                  ]}
                  numberOfLines={1}
                >
                  {conv.messages[conv.messages.length - 1]?.text ?? ""}
                </Text>
                <Text style={[styles.convContext, { color: colors.gray400 }]}>
                  {conv.bookingContext}
                </Text>
              </View>
              {conv.unreadCount > 0 && (
                <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.unreadText}>{conv.unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "Poppins_700Bold",
  },
  totalBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  totalBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Poppins_700Bold",
  },
  convRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 14,
    minHeight: 72,
  },
  convAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  convAvatarText: {
    fontSize: 18,
    fontFamily: "Poppins_700Bold",
  },
  convInfo: { flex: 1 },
  convTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  convName: {
    fontSize: 15,
    fontFamily: "Poppins_600SemiBold",
  },
  convTime: {
    fontSize: 12,
    fontFamily: "Poppins_400Regular",
  },
  convPreview: {
    fontSize: 13,
    marginBottom: 2,
  },
  convContext: {
    fontSize: 11,
    fontFamily: "Poppins_400Regular",
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  unreadText: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "Poppins_700Bold",
  },
  divider: {
    height: 1,
    marginLeft: 82,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    gap: 12,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Poppins_600SemiBold",
    textAlign: "center",
  },
  emptySub: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 14,
    borderBottomWidth: 1,
  },
  chatHeaderInfo: { flex: 1 },
  chatHeaderName: {
    fontSize: 16,
    fontFamily: "Poppins_600SemiBold",
  },
  chatHeaderSub: {
    fontSize: 12,
    fontFamily: "Poppins_400Regular",
  },
  msgRow: {
    marginBottom: 12,
    alignItems: "flex-start",
  },
  msgRowOwner: {
    alignItems: "flex-end",
  },
  bubble: {
    maxWidth: "75%",
    padding: 12,
    borderRadius: 14,
  },
  bubbleText: {
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
    lineHeight: 20,
  },
  bubbleTime: {
    fontSize: 10,
    fontFamily: "Poppins_400Regular",
    marginTop: 4,
    textAlign: "right",
  },
  quickReply: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickReplyText: {
    fontSize: 12,
    fontFamily: "Poppins_400Regular",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 10,
  },
  messageInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Poppins_400Regular",
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
