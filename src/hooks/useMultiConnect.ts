"use client"

import { useWalletStore } from "@/store/wallet-store"
import { Connector, useConnect, useDisconnect } from "wagmi"

import { getConnectorById } from "@/lib/utils"

export function useMultiConnect() {
  const { addWallet, primaryWalletId, walletsInfo } = useWalletStore()
  const { connectAsync, connectors } = useConnect()
  const { disconnectAsync } = useDisconnect()

  async function connectNewWallet(connector: Connector) {
    const primary = walletsInfo.find((w) => w.id === primaryWalletId)

    try {
      // reset supaya popup connect muncul lagi
      await disconnectAsync()

      const result = await connectAsync({ connector })

      const account = result.accounts[0]

      addWallet({
        id: `${connector.id}-${account}`,
        address: account,
        connectorId: connector.id,
        provider: connector.name,
      })

      // reconnect ke primary wallet (A)
      if (primary) {
        const primaryConnector = getConnectorById(
          primary.connectorId,
          connectors
        )
        if (primaryConnector) {
          await disconnectAsync()
          await connectAsync({ connector: primaryConnector })
        }
      }
    } catch (err) {
      console.log("User cancelled connect", err)

      // kalau gagal, balik lagi ke primary wallet
      if (primary) {
        const primaryConnector = getConnectorById(
          primary.connectorId,
          connectors
        )
        if (primaryConnector) {
          await disconnectAsync()
          await connectAsync({ connector: primaryConnector })
        }
      }
    }
  }

  return { connectors, connectNewWallet }
}
