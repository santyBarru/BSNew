import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import * as messageService from '../services/messageService';
import Colors from '../utils/colors';

interface ContactButtonProps {
  currentUserId: string;
  targetUserId: string;
  targetUserName: string;
  targetUserAvatar?: string | null;
  navigation: any;
  style?: any;
  label?: string;
}

export default function ContactButton({
  currentUserId,
  targetUserId,
  targetUserName,
  targetUserAvatar,
  navigation,
  style,
  label = 'Contactar',
}: ContactButtonProps) {
  const [loading, setLoading] = React.useState(false);

  const handleContact = async () => {
    if (!currentUserId || !targetUserId) {
      Alert.alert('Error', 'Debes iniciar sesión para contactar');
      return;
    }

    if (currentUserId === targetUserId) {
      Alert.alert('Error', 'No puedes contactarte a ti mismo');
      return;
    }

    setLoading(true);
    try {
      // Get or create conversation
      const { data: conversation, error } = await messageService.getOrCreateConversation(
        currentUserId,
        targetUserId
      );

      if (error || !conversation) {
        Alert.alert('Error', 'No se pudo crear la conversación');
        return;
      }

      // Navigate to chat
      navigation.navigate('Chat', {
        conversationId: conversation.id,
        otherUserId: targetUserId,
        otherUserName: targetUserName,
        otherUserAvatar: targetUserAvatar,
      });
    } catch (error) {
      console.error('Error creating conversation:', error);
      Alert.alert('Error', 'Algo salió mal al crear la conversación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={handleContact}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color={Colors.surface} size="small" />
      ) : (
        <>
          <Text style={styles.icon}>💬</Text>
          <Text style={styles.text}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  text: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
});
