import { create } from "zustand";
import { persist } from "zustand/middleware";

const uselayoutstore = create(
    persist(
        (set) => ({
            activeTab: "chats",
            selectedContact: null,
            setselectedContact: (contact) => set({ selectedContact: contact }),
            setactiveTab: (tab) => set({ activeTab: tab }),
            settheme: (theme) => set({ theme }),
        }),
        {
            name: "layout-storage",
            getStorage: () => localStorage,
        }
    )
)

export default uselayoutstore;