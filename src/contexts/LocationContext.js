import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LocationContext = createContext(null);

const DEFAULT_LOCATION = {
  address: 'Select your location',
  latitude: 31.5204,
  longitude: 74.3587,
  isSet: false,
};

export function LocationProvider({ children }) {
  const [location, setLocationState] = useState(DEFAULT_LOCATION);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSavedLocation();
  }, []);

  async function loadSavedLocation() {
    try {
      const saved = await AsyncStorage.getItem('userLocation');
      if (saved) {
        const parsed = JSON.parse(saved);
        setLocationState({ ...parsed, isSet: true });
      }
    } catch (error) {
      console.error('Error loading location:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function setLocation(newLocation) {
    const loc = { ...newLocation, isSet: true };
    setLocationState(loc);
    await AsyncStorage.setItem('userLocation', JSON.stringify(loc));
  }

  async function clearLocation() {
    setLocationState(DEFAULT_LOCATION);
    await AsyncStorage.removeItem('userLocation');
  }

  return (
    <LocationContext.Provider
      value={{
        location,
        isLoading,
        setLocation,
        clearLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within LocationProvider');
  }
  return context;
}
