import React, { useState, useEffect, useRef, useCallback } from "react";
import { FlatList, KeyboardAvoidingView, Platform, View, Text, Pressable, TextInput } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { Avatar } from "../../components/Avatar";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { colors } from "../../utils/theme";
import { formatRelativeTime } from "../../utils/helpers";
import api from "../../services/api";

interface Message {
  id: number;
  senderId: number;
  content: string;
  createdAt: string;
}

interface MessagesScreenProps {
  route: { params: { conversationId: number; otherUserName: string; otherUserAvatar?: string } };
  navigation: { goBack: () => void };
}

const MessagesScreen: React.FC<MessagesScreenProps> = ({ route, navigation }) => {
  const { conversationId, otherUserName, otherUserAvatar } = route.params;
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const loadMessages = useCallback(async () => {
    try {
      const res = await api.get(`/conversations/${conversationId}/messages`);
      setMessages(res.data.data || []);
    } catch {
      setMessages([]);
    }
  }, [conversationId]);

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, [loadMessages]);

  const sendMessage = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await api.post(`/conversations/${conversationId}/messages`, {
        content: text.trim(),
      });
      setText("");
      await loadMessages();
    } catch {
      // silently fail - message will be missing but app won't crash
    } finally {
      setSending(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.senderId === -1;
    return (
      <View
        style={{
          alignSelf: isMe ? "flex-end" : "flex-start",
          maxWidth: "80%",
          marginBottom: 12,
        }}
      >
        <View
          style={{
            backgroundColor: isMe ? colors.primary : colors.surface,
            borderRadius: 16,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderWidth: isMe ? 0 : 1,
            borderColor: colors.border,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              color: isMe ? colors.textInverse : colors.text,
              lineHeight: 20,
            }}
          >
            {item.content}
          </Text>
        </View>
        <Text
          style={{
            fontSize: 10,
            color: colors.textTertiary,
            marginTop: 4,
            textAlign: isMe ? "right" : "left",
          }}
        >
          {formatRelativeTime(item.createdAt)}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <View style={{ height: 120, overflow: "hidden" }}>
          <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              flex: 1,
              paddingHorizontal: 16,
              paddingTop: 48,
              justifyContent: "flex-start",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Pressable onPress={() => navigation.goBack()} style={{ padding: 8 }}>
                <Icon name="ArrowLeft" size={24} color={colors.textInverse} />
              </Pressable>
              <Avatar name={otherUserName} uri={otherUserAvatar} size="sm" />
              <View>
                <Text style={{ fontSize: 16, color: colors.textInverse, fontWeight: "700" }}>
                  {otherUserName}
                </Text>
                <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>
                  Online
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        <AnimatedScreen>
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderMessage}
            contentContainerStyle={{
              padding: 16,
              paddingBottom: 8,
              flexGrow: 1,
              justifyContent: "flex-end",
            }}
            inverted
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: false })
            }
            ListEmptyComponent={
              <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <Icon name="MessageSquare" size={40} color={colors.borderDark} />
                <Text style={{ fontSize: 14, color: colors.textTertiary, marginTop: 8 }}>
                  No messages yet. Start the conversation!
                </Text>
              </View>
            }
          />
        </AnimatedScreen>

        <View
          style={{
            paddingHorizontal: 16,
            paddingVertical: 12,
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 9999,
                height: 44,
              }}
            >
              <TextInput
                style={{
                  flex: 1,
                  fontSize: 14,
                  color: colors.text,
                  paddingHorizontal: 16,
                }}
                value={text}
                onChangeText={setText}
                placeholder="Type a message..."
                placeholderTextColor={colors.textTertiary}
                onSubmitEditing={sendMessage}
                returnKeyType="send"
              />
            </View>
            <Pressable
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: text.trim() ? colors.primary : colors.border,
                justifyContent: "center",
                alignItems: "center",
              }}
              onPress={sendMessage}
              disabled={!text.trim() || sending}
            >
              <Icon
                name="Send"
                size={20}
                color={text.trim() ? colors.textInverse : colors.textTertiary}
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default MessagesScreen;
