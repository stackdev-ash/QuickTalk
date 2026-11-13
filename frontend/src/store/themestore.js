import { create } from "zustand";
import { persist } from "zustand/middleware";

const usethemestore = create(
    persist(
        (set) => ({
            theme: "white",
            settheme: (theme) => set({ theme }),
        }),
        {
            name: "theme-storage",       
            getStorage: () => localStorage, 
        }
    )
)

export default usethemestore;