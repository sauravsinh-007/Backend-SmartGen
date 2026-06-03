import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Pressable,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInLeft, FadeInRight } from 'react-native-reanimated';

import { assistantService, type ChatMessage } from '../../services/assistant.service';
import { showErrorToast } from '../../utils/toast';
import { useAuthStore } from '../../store/auth.store';
import Avatar from '../../components/ui/Avatar';
import { colors, typography, spacing, radius } from '../../theme';

const QUICK_PROMPTS = [
  'What should I wear to a business meeting?',
  'Suggest a casual Friday outfit',
  'Help me build a capsule wardrobe',
  'What colors go well together?',
];

interface DisplayMessage extends ChatMessage {
  id: string;
  timestamp: Date;
}

export default function AIAssistantScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const scrollRef = useRef<ScrollView>(null);

  const [messages, setMessages] = useState<DisplayMessage[]>([
    {
      id: '0',
      role: 'assistant',
      content: `Hi! I'm your AI fashion stylist. I know your wardrobe inside and out. Ask me anything about outfits, style tips, or what to wear today!`,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: DisplayMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const apiMessages: ChatMessage[] = [
        ...messages.filter((m) => m.id !== '0').map(({ role, content }) => ({ role, content })),
        { role: 'user', content: trimmed },
      ];

      const response = await assistantService.chat(apiMessages);

      const assistantMsg: DisplayMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      showErrorToast('AI error', 'Could not get a response. Try again.');
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
      setInputText(trimmed);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.aiAvatar}>
          <LinearGradient colors={[colors.accent, colors.primary]} style={styles.aiGradient}>
            <Ionicons name="sparkles" size={20} color={colors.white} />
          </LinearGradient>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>AI Stylist</Text>
          <View style={styles.onlineRow}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Powered by Claude AI</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
        keyboardVerticalOffset={insets.top}
      >
        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((msg, i) => (
            <Animated.View
              key={msg.id}
              entering={msg.role === 'user' ? FadeInRight.delay(50) : FadeInLeft.delay(50)}
            >
              <MessageBubble message={msg} userName={user?.name} userAvatar={user?.profilePhoto?.url} />
            </Animated.View>
          ))}

          {isTyping && (
            <Animated.View entering={FadeInDown} style={styles.typingIndicator}>
              <View style={styles.aiAvatarSm}>
                <LinearGradient colors={[colors.accent, colors.primary]} style={styles.aiGradientSm}>
                  <Ionicons name="sparkles" size={12} color={colors.white} />
                </LinearGradient>
              </View>
              <View style={styles.typingBubble}>
                <ActivityIndicator size="small" color={colors.text.tertiary} />
                <Text style={styles.typingText}>Thinking...</Text>
              </View>
            </Animated.View>
          )}

          {/* Quick prompts - only shown when no conversation yet */}
          {messages.length === 1 && (
            <Animated.View entering={FadeInDown.delay(300)} style={styles.quickPrompts}>
              <Text style={styles.quickPromptsTitle}>Suggestions</Text>
              {QUICK_PROMPTS.map((prompt) => (
                <Pressable
                  key={prompt}
                  onPress={() => sendMessage(prompt)}
                  style={styles.quickPrompt}
                >
                  <Text style={styles.quickPromptText}>{prompt}</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.primary} />
                </Pressable>
              ))}
            </Animated.View>
          )}

          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Input */}
        <View style={[styles.inputRow, { paddingBottom: Math.max(insets.bottom, spacing.base) }]}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Ask your AI stylist..."
              placeholderTextColor={colors.text.tertiary}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              onSubmitEditing={() => sendMessage(inputText)}
              returnKeyType="send"
              selectionColor={colors.primary}
            />
            <Pressable
              onPress={() => sendMessage(inputText)}
              disabled={!inputText.trim() || isTyping}
              style={[styles.sendBtn, (!inputText.trim() || isTyping) && styles.sendBtnDisabled]}
            >
              <LinearGradient
                colors={inputText.trim() ? [colors.primaryLight, colors.primary] : [colors.background.elevated, colors.background.elevated]}
                style={styles.sendGradient}
              >
                <Ionicons name="send" size={16} color={inputText.trim() ? colors.white : colors.text.tertiary} />
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function MessageBubble({ message, userName, userAvatar }: {
  message: DisplayMessage;
  userName?: string;
  userAvatar?: string;
}) {
  const isUser = message.role === 'user';

  return (
    <View style={[bubbleStyles.row, isUser && bubbleStyles.rowUser]}>
      {!isUser && (
        <View style={bubbleStyles.aiAvatarSm}>
          <LinearGradient colors={[colors.accent, colors.primary]} style={bubbleStyles.aiGradient}>
            <Ionicons name="sparkles" size={12} color={colors.white} />
          </LinearGradient>
        </View>
      )}

      <View style={[bubbleStyles.bubble, isUser ? bubbleStyles.userBubble : bubbleStyles.aiBubble]}>
        <Text style={[bubbleStyles.text, isUser && bubbleStyles.userText]}>
          {message.content}
        </Text>
      </View>

      {isUser && (
        <Avatar name={userName} uri={userAvatar} size={28} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  aiAvatar: { },
  aiGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {},
  title: { ...typography.heading.h3, color: colors.text.primary },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  onlineDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.success },
  onlineText: { ...typography.caption, color: colors.text.tertiary },
  messageList: { paddingHorizontal: spacing.base, paddingTop: spacing.base },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  aiAvatarSm: {},
  aiGradientSm: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.background.card,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  typingText: { ...typography.body.small, color: colors.text.tertiary },
  quickPrompts: { marginTop: spacing.lg },
  quickPromptsTitle: { ...typography.label.medium, color: colors.text.tertiary, marginBottom: spacing.sm },
  quickPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  quickPromptText: { ...typography.body.medium, color: colors.text.secondary, flex: 1 },
  inputRow: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.default,
    backgroundColor: colors.background.primary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.background.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border.light,
    paddingLeft: spacing.base,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.body.medium,
    color: colors.text.primary,
    maxHeight: 100,
    paddingVertical: spacing.sm,
  },
  sendBtn: {},
  sendBtnDisabled: { opacity: 0.5 },
  sendGradient: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const bubbleStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.md,
    maxWidth: '85%',
  },
  rowUser: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  aiAvatarSm: {},
  aiGradient: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    flex: 1,
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  aiBubble: {
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.default,
    borderBottomLeftRadius: radius.sm,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: radius.sm,
  },
  text: {
    ...typography.body.medium,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  userText: { color: colors.white },
});
