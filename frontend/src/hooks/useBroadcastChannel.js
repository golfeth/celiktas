import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Hook for using BroadcastChannel API to sync data between tabs
 * @param {string} channelName - Name of the broadcast channel
 * @param {Object} options - Configuration options
 * @returns {Object} - { messages, sendMessage, lastMessage, clearMessages }
 */
export const useBroadcastChannel = (
  channelName,
  options = {}
) => {
  const {
    onMessage = null,
    onError = null,
    filter = null
  } = options;

  const [messages, setMessages] = useState([]);
  const [lastMessage, setLastMessage] = useState(null);
  const channelRef = useRef(null);

  useEffect(() => {
    // Check if BroadcastChannel is supported
    if (!('BroadcastChannel' in window)) {
      console.warn('BroadcastChannel is not supported in this browser');
      return;
    }

    // Create channel
    const channel = new BroadcastChannel(channelName);
    channelRef.current = channel;

    // Handle incoming messages
    const handleMessage = (event) => {
      const message = {
        ...event.data,
        receivedAt: new Date().toISOString()
      };

      // Apply filter if provided
      if (filter && !filter(message)) {
        return;
      }

      setMessages(prev => [...prev, message]);
      setLastMessage(message);

      // Call custom onMessage handler
      if (onMessage) {
        onMessage(message);
      }

      console.log(`📡 Broadcast message received on ${channelName}:`, message);
    };

    // Handle errors
    const handleError = (error) => {
      console.error(`❌ BroadcastChannel error on ${channelName}:`, error);

      if (onError) {
        onError(error);
      }
    };

    // Set up listeners
    channel.onmessage = handleMessage;
    channel.onmessageerror = handleError;

    // Cleanup
    return () => {
      console.log(`🔌 Closing BroadcastChannel: ${channelName}`);
      channel.close();
    };
  }, [channelName, onMessage, onError, filter]);

  // Send message to channel
  const sendMessage = useCallback((message) => {
    if (!channelRef.current) {
      console.warn(`BroadcastChannel ${channelName} is not available`);
      return false;
    }

    try {
      const messageToSend = {
        ...message,
        sentAt: new Date().toISOString()
      };

      channelRef.current.postMessage(messageToSend);
      console.log(`📤 Broadcast message sent on ${channelName}:`, messageToSend);
      return true;
    } catch (error) {
      console.error(`❌ Failed to send broadcast message on ${channelName}:`, error);
      return false;
    }
  }, [channelName]);

  // Clear message history
  const clearMessages = useCallback(() => {
    setMessages([]);
    setLastMessage(null);
    console.log(`🧹 Cleared broadcast messages for ${channelName}`);
  }, [channelName]);

  // Check if channel is supported
  const isSupported = 'BroadcastChannel' in window;

  return {
    messages,
    lastMessage,
    sendMessage,
    clearMessages,
    isSupported
  };
};

export default useBroadcastChannel;
