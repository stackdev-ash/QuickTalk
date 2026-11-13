import { create } from "zustand";
import { persist } from "zustand/middleware";

// Create a store
const useuserstore = create(
  persist(
    (set) => ({
      user: null,
      isauthenticated: false,
      setuser: (userdata) => set({ user: userdata, isauthenticated: true }),
      clearuser: () => set({ user: null, isauthenticated: false }),
    }),
    {
      name: "user-storage",
      getStorage: () => localStorage
    }
  )
);

export default useuserstore;
