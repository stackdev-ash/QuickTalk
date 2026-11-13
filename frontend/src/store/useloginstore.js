import { create } from "zustand";
import { persist } from "zustand/middleware";

// Create a store
const useloginstore = create(
  persist(
    (set) => ({
      step: 1,
      userPhoneData: null,
      setstep: (step) => set({ step }),
      setuserphonedata: (data) => set({ userPhoneData: data }),
      resetloginstate: () => set({ step: 1, userPhoneData: null })
    }),
    { name: "login-storage", partialize: (state) => ({ step: state.step, userPhoneData: state.userPhoneData }) }
  )
);


export default useloginstore