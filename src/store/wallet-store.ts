import { create } from "zustand"
import { persist } from "zustand/middleware"

export type ConnectedWallet = {
  id: string
  address: string
  connectorId: string // simpan ID saja
  provider: string
}

type WalletState = {
  walletsInfo: ConnectedWallet[]
  primaryWalletId: string | null
  addWallet: (wallet: ConnectedWallet) => void
  setPrimaryWallet: (id: string | null) => void
  removeWallet: (id: string) => void
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      walletsInfo: [],
      primaryWalletId: null,
      addWallet: (wallet) =>
        set((state) => {
          if (state.walletsInfo.find((w) => w.id === wallet.id)) {
            return state
          }
          const newWallets = [...state.walletsInfo, wallet]
          return {
            walletsInfo: newWallets,
            primaryWalletId: state.primaryWalletId ?? wallet.id,
          }
        }),
      setPrimaryWallet: (id) => set(() => ({ primaryWalletId: id })),
      removeWallet: (id) =>
        set((state) => ({
          walletsInfo: state.walletsInfo.filter((w) => w.id !== id),
          primaryWalletId:
            state.primaryWalletId === id ? null : state.primaryWalletId,
        })),
    }),
    {
      name: "multi-wallet-store",
    }
  )
)
