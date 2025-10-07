"use client"

import { useEffect } from "react"
import { useWalletStore } from "@/store/wallet-store"
import { useConnectModal } from "@rainbow-me/rainbowkit"
import { useAccount } from "wagmi"

export default function MultiWalletManager() {
  const { address, connector, isConnected } = useAccount()
  const { openConnectModal } = useConnectModal()

  const { walletsInfo, primaryWalletId, addWallet, setPrimaryWallet } =
    useWalletStore()

  // capture wallet when connected
  useEffect(() => {
    if (isConnected && address && connector) {
      const walletId = `${connector.id}-${address}`
      addWallet({
        id: walletId,
        address,
        connectorId: connector.id,
        provider: "browserExtension",
      })
    }
  }, [isConnected, address, connector, addWallet])

  return (
    <div className="rounded-lg border p-4">
      <h2 className="mb-2 font-bold">Connected Wallets</h2>
      <ul className="mb-4">
        {walletsInfo.map((w) => (
          <li key={w.id} className="flex items-center gap-2">
            <span>{w.address}</span>
            {primaryWalletId === w.id && (
              <span className="text-green-500">(active)</span>
            )}
            {primaryWalletId !== w.id && (
              <button
                className="text-blue-500"
                onClick={() => setPrimaryWallet(w.id)}
              >
                Set Active
              </button>
            )}
          </li>
        ))}
      </ul>
      <button
        className="rounded bg-blue-500 px-3 py-1 text-white"
        onClick={() => {
          try {
            openConnectModal?.()
          } catch (error) {
            console.log(error)
          }
        }}
      >
        Connect New Wallet
      </button>
    </div>
  )
}
