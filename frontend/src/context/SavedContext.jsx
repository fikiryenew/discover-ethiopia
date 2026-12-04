import { createContext, useContext, useState, useEffect } from 'react';

const SavedContext = createContext(null);
const STORAGE_KEY = 'discover_ethiopia_saved';

export const SavedProvider = ({ children }) => {
  const [savedItems, setSavedItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedItems]);

  const isSaved = (type, slug) =>
    savedItems.some((item) => item.type === type && item.slug === slug);

  const toggleSave = (item) => {
    setSavedItems((prev) => {
      const exists = prev.some(
        (entry) => entry.type === item.type && entry.slug === item.slug
      );
      if (exists) {
        return prev.filter(
          (entry) => !(entry.type === item.type && entry.slug === item.slug)
        );
      }
      return [{ ...item, savedAt: new Date().toISOString() }, ...prev];
    });
  };

  const removeSaved = (type, slug) => {
    setSavedItems((prev) =>
      prev.filter((entry) => !(entry.type === type && entry.slug === slug))
    );
  };

  const clearSaved = () => setSavedItems([]);

  return (
    <SavedContext.Provider
      value={{ savedItems, isSaved, toggleSave, removeSaved, clearSaved }}
    >
      {children}
    </SavedContext.Provider>
  );
};

export const useSaved = () => {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error('useSaved must be used inside SavedProvider');
  return ctx;
};