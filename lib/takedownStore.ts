import { createMMKV } from "react-native-mmkv";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { MatchingImageType } from "@/app/(tabs)/index";

const storage = createMMKV();

const mmkvStorage = {
  getItem: (name: string) => {
    const value = storage.getString(name);
    return value ?? null;
  },
  setItem: (name: string, value: string) => {
    storage.set(name, value);
  },
  removeItem: (name: string) => {
    storage.remove(name);
  },
};

type TakedownStoreType = {
  takedownItems: MatchingImageType[];
  addTakedownItem: (item: MatchingImageType) => void;
  removeTakedownItem: (item: MatchingImageType) => void;
  clearTakedownItems: () => void;
};

export const useTakedownStore = create<TakedownStoreType>()(
  persist(
    (set) => ({
      takedownItems: [],
      addTakedownItem: (item) =>
        set((state) => ({
          takedownItems: [...state.takedownItems, item].sort(
            (a, b) => b.match_score - a.match_score,
          ),
        })),
      removeTakedownItem: (item) =>
        set((state) => ({
          takedownItems: state.takedownItems.filter((i) => i !== item),
        })),
      clearTakedownItems: () => set({ takedownItems: [] }),
    }),
    {
      name: "takedown-storage",
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
