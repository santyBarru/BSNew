import { supabase } from './supabase';

export interface Conversation {
  id: string;
  participant1_id: string;
  participant2_id: string;
  last_message_at: string;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface ConversationWithDetails {
  conversation_id: string;
  participant1_id: string;
  participant2_id: string;
  last_message_at: string;
  created_at: string;
  participant1_name: string;
  participant1_avatar: string | null;
  participant1_type: string;
  participant2_name: string;
  participant2_avatar: string | null;
  participant2_type: string;
  last_message_content: string | null;
  last_message_sender_id: string | null;
  unread_count: number;
}

// Get or create conversation between two users
export const getOrCreateConversation = async (userId1: string, userId2: string) => {
  try {
    // Ensure participant1_id is always smaller to maintain uniqueness
    const [participant1, participant2] = userId1 < userId2 ? [userId1, userId2] : [userId2, userId1];

    // Try to get existing conversation
    const { data: existingConv, error: fetchError } = await supabase
      .from('conversations')
      .select('*')
      .eq('participant1_id', participant1)
      .eq('participant2_id', participant2)
      .single();

    if (existingConv) {
      return { data: existingConv, error: null };
    }

    // Create new conversation if doesn't exist
    const { data, error } = await supabase
      .from('conversations')
      .insert([{
        participant1_id: participant1,
        participant2_id: participant2,
      }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error getting/creating conversation:', error);
    return { data: null, error: error.message };
  }
};

// Get all conversations for a user
export const getUserConversations = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('conversations_with_details')
      .select('*')
      .or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`)
      .order('last_message_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching conversations:', error);
    return { data: null, error: error.message };
  }
};

// Get messages for a conversation
export const getConversationMessages = async (conversationId: string) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching messages:', error);
    return { data: null, error: error.message };
  }
};

// Send a message
export const sendMessage = async (conversationId: string, senderId: string, content: string) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .insert([{
        conversation_id: conversationId,
        sender_id: senderId,
        content: content,
      }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error sending message:', error);
    return { data: null, error: error.message };
  }
};

// Mark messages as read
export const markMessagesAsRead = async (conversationId: string, userId: string) => {
  try {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', userId)
      .eq('is_read', false);

    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    console.error('Error marking messages as read:', error);
    return { error: error.message };
  }
};

// Get unread message count for a user
export const getUnreadCount = async (userId: string) => {
  try {
    // Get all conversations for user
    const { data: conversations, error: convError } = await supabase
      .from('conversations')
      .select('id')
      .or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`);

    if (convError) throw convError;

    if (!conversations || conversations.length === 0) {
      return { data: 0, error: null };
    }

    const conversationIds = conversations.map(c => c.id);

    // Count unread messages
    const { count, error } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .in('conversation_id', conversationIds)
      .neq('sender_id', userId)
      .eq('is_read', false);

    if (error) throw error;
    return { data: count || 0, error: null };
  } catch (error: any) {
    console.error('Error getting unread count:', error);
    return { data: 0, error: error.message };
  }
};

// Subscribe to new messages in a conversation (real-time)
export const subscribeToMessages = (conversationId: string, callback: (message: Message) => void) => {
  const subscription = supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        callback(payload.new as Message);
      }
    )
    .subscribe();

  return subscription;
};

// Subscribe to conversation updates (real-time)
export const subscribeToConversations = (userId: string, callback: (conversation: Conversation) => void) => {
  const subscription = supabase
    .channel(`conversations:${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'conversations',
      },
      (payload) => {
        const conv = payload.new as Conversation;
        // Only trigger if user is participant
        if (conv.participant1_id === userId || conv.participant2_id === userId) {
          callback(conv);
        }
      }
    )
    .subscribe();

  return subscription;
};

// Delete a conversation
export const deleteConversation = async (conversationId: string) => {
  try {
    const { error } = await supabase
      .from('conversations')
      .delete()
      .eq('id', conversationId);

    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    console.error('Error deleting conversation:', error);
    return { error: error.message };
  }
};
