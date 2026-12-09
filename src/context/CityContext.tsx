"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { City } from "@/models/city";
import { backendApi } from "@/lib/api";
import { mapDbCityToClientCity } from "@/services/cityService";
import { citySelectionService } from "@/services/citySelectionService";

interface CityContextValue {
  cities: City[];
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  loading: boolean;
  error: string | null;
  reloadCities: () => Promise<void>;
}

const CityContext = createContext<CityContextValue | null>(null);

const subscribeCity = (cb: () => void) => citySelectionService.subscribe(cb);
const getCityRaw = () => citySelectionService.getRaw();
const getServerCityRaw = () => "";

async function fetchCitiesSafely(): Promise<City[]> {
  const res = await backendApi.getPublicCities({ sort: "featured" });
  if (res?.success && Array.isArray(res.data)) {
    return res.data.map(mapDbCityToClientCity);
  }
  throw new Error("Invalid cities response");
}

function reconcileStoredCity(list: City[]): void {
  const currentStored = citySelectionService.get();
  if (list.length > 0) {
    const valid = citySelectionService.resolveValidCity(currentStored, list);
    if (valid && valid !== currentStored) {
      citySelectionService.set(valid);
    }
  } else if (currentStored) {
    citySelectionService.clear();
  }
}

export function CityProvider({ children }: { children: ReactNode }) {
  const storedRaw = useSyncExternalStore(subscribeCity, getCityRaw, getServerCityRaw);
  const storedCity = citySelectionService.parseRaw(storedRaw);

  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchCitiesSafely()
      .then((list) => {
        if (!active) return;
        setCities(list);
        setError(null);
        reconcileStoredCity(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load cities");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const reloadCities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchCitiesSafely();
      setCities(list);
      reconcileStoredCity(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load cities");
    } finally {
      setLoading(false);
    }
  }, []);

  const setSelectedCity = useCallback((cityName: string) => {
    citySelectionService.set(cityName);
  }, []);

  const selectedCity =
    cities.length > 0
      ? citySelectionService.resolveValidCity(storedCity, cities)
      : storedCity;

  return (
    <CityContext.Provider
      value={{
        cities,
        selectedCity,
        setSelectedCity,
        loading,
        error,
        reloadCities,
      }}
    >
      {children}
    </CityContext.Provider>
  );
}

export function useSelectedCity(): CityContextValue {
  const ctx = useContext(CityContext);
  if (!ctx) {
    throw new Error("useSelectedCity must be used inside CityProvider");
  }
  return ctx;
}
