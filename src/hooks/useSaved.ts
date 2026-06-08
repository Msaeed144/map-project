import { useState, useEffect } from "react";

export function useSaved() {
  const [savedItems, setSavedItems] = useState(() => {
    const localData = localStorage.getItem("saved");
    return localData ? JSON.parse(localData) : ["پیش‌فرض"];
  });

  useEffect(() => {
    localStorage.setItem("saved", JSON.stringify(savedItems));
  }, [savedItems]);

  const addItem = (newItem) => {
    if (!newItem || newItem.trim() === "") return;
    
    setSavedItems((prevItems) => {
      if (prevItems.includes(newItem)) return prevItems; 
      return [...prevItems, newItem];
    });
  };
  const removeItem = (itemToRemove) => {
    setSavedItems((prevItems) => prevItems.filter(item => item !== itemToRemove));
  };

  return { savedItems, addItem, removeItem };
}