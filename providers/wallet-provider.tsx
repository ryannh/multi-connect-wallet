"use client"

import "@rainbow-me/rainbowkit/styles.css"

import type { ReactNode } from "react"
import { getDefaultConfig, RainbowKitProvider } from "@rainbow-me/rainbowkit"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { WagmiProvider } from "wagmi"
import { arbitrum, mainnet, polygon } from "wagmi/chains"

/**
 * Gunakan getDefaultConfig untuk membuat config compatibel Wagmi v2 + RainbowKit v2.
 * Pastikan kamu set NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID (WalletConnect v2 projectId).
 */
export const wagmiConfig = getDefaultConfig({
  appName: "MultiWallet PoC",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "",
  chains: [mainnet, polygon, arbitrum],
  ssr: true,
  // opsional: ssr: true, atau props lain yang didukung getDefaultConfig
})

const queryClient = new QueryClient()

export function WalletProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiConfig}>
        {/* RainbowKitProvider tidak butuh prop chains lagi di v2 */}
        <RainbowKitProvider>{children}</RainbowKitProvider>
      </WagmiProvider>
    </QueryClientProvider>
  )
}
