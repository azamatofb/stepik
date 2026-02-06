import { useCallback, useState } from 'react';
import logger from '../utils/logger';

function useLocalStorage<T>(key: string, defaultValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return defaultValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : defaultValue;
    } catch (error) {
      logger.error('Failed to read localStorage', error);
      return defaultValue;
    }
  });

  const setValue = useCallback(
    (value: T) => {
      try {
        setStoredValue(value);
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        logger.error('Failed to write localStorage', error);
      }
    },
    [key]
  );

  return [storedValue, setValue] as const;
}

export default useLocalStorage;
