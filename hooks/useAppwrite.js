// hooks/useAppwrite.js - COMPLETELY FIXED TO PREVENT INFINITE LOOPS
import { useState, useEffect, useCallback, useRef } from 'react';

export const useAppwrite = (promiseFunction, dependencies = []) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  
  // CRITICAL FIX: Prevent infinite loops with ref tracking
  const lastCallRef = useRef(null);
  const isLoadingRef = useRef(false);
  const timeoutRef = useRef(null);

  const fetchData = useCallback(async () => {
    // Skip if no function provided
    if (!promiseFunction || typeof promiseFunction !== 'function') {
      setIsLoading(false);
      return;
    }

    // CRITICAL: Prevent multiple simultaneous calls
    if (isLoadingRef.current) {
      console.log('useAppwrite: Call already in progress, skipping');
      return;
    }

    // CRITICAL: Debounce rapid calls
    const currentCall = Date.now();
    if (lastCallRef.current && (currentCall - lastCallRef.current) < 100) {
      console.log('useAppwrite: Debouncing rapid call');
      return;
    }

    try {
      isLoadingRef.current = true;
      lastCallRef.current = currentCall;
      setIsLoading(true);
      setError(null);
      
      console.log('useAppwrite: Calling promiseFunction');
      
      // Add timeout to prevent hanging requests
      const timeoutPromise = new Promise((_, reject) => {
        timeoutRef.current = setTimeout(() => {
          reject(new Error('Request timeout'));
        }, 15000); // 15 second timeout
      });

      const result = await Promise.race([
        promiseFunction(),
        timeoutPromise
      ]);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      console.log('useAppwrite: Success, result:', result);
      setData(result);
      
    } catch (err) {
      console.error('useAppwrite: Error in promiseFunction:', err);
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      
      // Handle specific error cases
      if (err.message?.includes('Database not found') || 
          err.message?.includes('Collection not found')) {
        console.log('useAppwrite: Database/Collection not found, providing empty data');
        
        // Provide appropriate fallback based on function name
        const functionName = promiseFunction.name;
        if (functionName === 'getSubjects' || 
            functionName === 'getUnits' || 
            functionName === 'getTopics' || 
            functionName === 'getNotes' ||
            functionName === 'getAttendanceForSubject' ||
            functionName === 'getTimetableForDay') {
          setData([]);
        } else {
          setData(null);
        }
        
        // Don't set this as an error since it's expected for new users
        setError(null);
      } else if (err.code === 401 && promiseFunction.name === 'getCurrentUser') {
        console.log('useAppwrite: Authentication error expected for getCurrentUser');
        setData(null);
        setError(null);
      } else {
        setError(err);
        
        // Provide fallback data for list functions
        const functionName = promiseFunction.name;
        console.log('useAppwrite: Setting error and fallback data for:', functionName);
        if (functionName === 'getSubjects' || 
            functionName === 'getUnits' || 
            functionName === 'getTopics' || 
            functionName === 'getNotes' ||
            functionName === 'getAttendanceForSubject' ||
            functionName === 'getTimetableForDay') {
          setData([]);
        }
      }
    } finally {
      isLoadingRef.current = false;
      setIsLoading(false);
    }
  }, [promiseFunction, retryCount, ...dependencies]);

  // Refetch function for manual refresh
  const refetch = useCallback(() => {
    console.log('useAppwrite: Manual refetch triggered');
    // Reset loading state and increment retry count
    isLoadingRef.current = false;
    setRetryCount(prev => prev + 1);
  }, []);

  // CRITICAL: Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      isLoadingRef.current = false;
    };
  }, []);

  // Initial fetch with debouncing
  useEffect(() => {
    // CRITICAL: Add delay to prevent rapid firing
    const debounceTimer = setTimeout(() => {
      fetchData();
    }, 50);

    return () => {
      clearTimeout(debounceTimer);
    };
  }, [fetchData]);

  return {
    data,
    isLoading,
    error,
    refetch,
  };
};