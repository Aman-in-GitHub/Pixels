import { create } from "zustand";

import type { MatchingImageType } from "@/app/(tabs)/index";
import type { MatchingVideoType } from "@/app/(tabs)/video";

type InfoSheetImageStoreType = {
  infoSheetImageItem: MatchingImageType | null;
  setInfoSheetImageItem: (item: MatchingImageType) => void;
  clearInfoSheetImageItem: () => void;
};

type InfoSheetVideoStoreType = {
  infoSheetVideoItem: MatchingVideoType | null;
  setInfoSheetVideoItem: (item: MatchingVideoType) => void;
  clearInfoSheetVideoItem: () => void;
};

export const useInfoSheetImageStore = create<InfoSheetImageStoreType>((set) => ({
  infoSheetImageItem: null,
  setInfoSheetImageItem: (item) => set({ infoSheetImageItem: item }),
  clearInfoSheetImageItem: () => set({ infoSheetImageItem: null }),
}));

export const useInfoSheetVideoStore = create<InfoSheetVideoStoreType>((set) => ({
  infoSheetVideoItem: null,
  setInfoSheetVideoItem: (item) => set({ infoSheetVideoItem: item }),
  clearInfoSheetVideoItem: () => set({ infoSheetVideoItem: null }),
}));
