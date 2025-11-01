import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Hook for managing offline queue
 * Actions added while offline will be executed when connection is restored
 * @returns {Object} - { queue, addToQueue, removeFromQueue, clearQueue, processing, lastProcessTime }
 */
export const useOfflineQueue = () => {
  const [queue, setQueue] = useState(() => {
    try {
      const saved = localStorage.getItem('offline-queue');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error loading offline queue:', error);
      return [];
    }
  });

  const [processing, setProcessing] = useState(false);
  const [lastProcessTime, setLastProcessTime] = useState(null);
  const [errorCount, setErrorCount] = useState({});
  const processingRef = useRef(false);

  // Save queue to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('offline-queue', JSON.stringify(queue));
    } catch (error) {
      console.error('Error saving offline queue:', error);
    }
  }, [queue]);

  // Process queue when online
  useEffect(() => {
    const processQueue = async () => {
      // Don't process if already processing or offline or queue is empty
      if (
        processingRef.current ||
        !navigator.onLine ||
        queue.length === 0
      ) {
        return;
      }

      processingRef.current = true;
      setProcessing(true);

      console.log(`🔄 Processing offline queue (${queue.length} items)...`);

      const remainingQueue = [...queue];
      let processedCount = 0;
      let errorCount = 0;

      for (let i = 0; i < remainingQueue.length; i++) {
        const item = remainingQueue[i];
        const { id, action, metadata, timestamp, retryCount = 0 } = item;

        try {
          console.log(`▶️ Processing queue item ${id}:`, metadata?.type || 'unknown');

          await action();

          // Remove from queue on success
          remainingQueue.splice(i, 1);
          i--;
          processedCount++;

          // Notify success
          window.dispatchEvent(new CustomEvent('queue:item-success', {
            detail: { id, metadata, timestamp }
          }));
        } catch (error) {
          console.error(`❌ Queue item ${id} failed:`, error);

          // Increment retry count
          const newRetryCount = retryCount + 1;
          const maxRetries = metadata?.maxRetries || 3;

          if (newRetryCount >= maxRetries) {
            // Remove item after max retries
            console.warn(`🗑️ Removing queue item ${id} after ${maxRetries} retries`);
            remainingQueue.splice(i, 1);
            i--;

            // Notify failure
            window.dispatchEvent(new CustomEvent('queue:item-failed', {
              detail: { id, metadata, timestamp, error: error.message }
            }));
          } else {
            // Update retry count
            remainingQueue[i] = {
              ...item,
              retryCount: newRetryCount,
              lastError: error.message,
              lastAttempt: new Date().toISOString()
            };
            errorCount++;
          }
        }
      }

      setQueue(remainingQueue);
      setProcessing(false);
      processingRef.current = false;
      setLastProcessTime(new Date());

      if (processedCount > 0) {
        console.log(`✅ Processed ${processedCount} queue items successfully`);
      }

      if (errorCount > 0) {
        console.warn(`⚠️ ${errorCount} queue items failed`);
      }
    };

    // Process immediately if online and not processing
    if (navigator.onLine && !processingRef.current && queue.length > 0) {
      processQueue();
    }

    // Listen for online event
    const handleOnline = () => {
      console.log('🌐 Back online - processing queue...');
      setTimeout(processQueue, 1000); // Wait 1 second for network to stabilize
    };

    window.addEventListener('online', handleOnline);

    // Also process periodically while online
    const interval = setInterval(() => {
      if (navigator.onLine && !processingRef.current && queue.length > 0) {
        processQueue();
      }
    }, 30000); // Every 30 seconds

    return () => {
      window.removeEventListener('online', handleOnline);
      clearInterval(interval);
    };
  }, [queue]);

  // Add item to queue
  const addToQueue = useCallback((action, metadata = {}) => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const queueItem = {
      id,
      action,
      metadata: {
        type: metadata.type || 'unknown',
        ...metadata
      },
      timestamp: new Date().toISOString(),
      retryCount: 0
    };

    setQueue(prev => [...prev, queueItem]);

    console.log(`📥 Added to queue:`, queueItem);

    window.dispatchEvent(new CustomEvent('queue:item-added', {
      detail: queueItem
    }));

    return id;
  }, []);

  // Remove specific item from queue
  const removeFromQueue = useCallback((id) => {
    setQueue(prev => {
      const item = prev.find(q => q.id === id);
      if (item) {
        console.log(`🗑️ Removed from queue:`, id);
        window.dispatchEvent(new CustomEvent('queue:item-removed', {
          detail: { id }
        }));
      }
      return prev.filter(item => item.id !== id);
    });
  }, []);

  // Clear entire queue
  const clearQueue = useCallback(() => {
    console.log(`🧹 Clearing offline queue (${queue.length} items)`);
    setQueue([]);
    window.dispatchEvent(new CustomEvent('queue:cleared', {
      detail: { count: queue.length }
    }));
  }, [queue.length]);

  // Get queue statistics
  const getStats = useCallback(() => {
    return {
      total: queue.length,
      processing,
      lastProcessTime,
      byType: queue.reduce((acc, item) => {
        const type = item.metadata?.type || 'unknown';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {})
    };
  }, [queue, processing, lastProcessTime]);

  return {
    queue,
    addToQueue,
    removeFromQueue,
    clearQueue,
    processing,
    lastProcessTime,
    getStats
  };
};

export default useOfflineQueue;
