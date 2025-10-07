import { useWalletStore } from "@/store/wallet-store"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Connector } from "wagmi"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getConnectorById(
  connectorId: string,
  connectors: readonly Connector[]
): Connector | undefined {
  return connectors.find((c) => c.id === connectorId)
}

export async function addWalletFromConnector(
  connector: Connector,
  connectAsync: (params: { connector: Connector }) => Promise<any>
) {
  const { addWallet } = useWalletStore.getState()

  // connect sekali saja waktu add wallet
  const result = await connectAsync({ connector })
  const account = result.accounts[0]

  addWallet({
    id: `${connector.id}-${account}`,
    address: account,
    connectorId: connector.id,
    provider: connector.name,
  })
}

export async function switchWallet(
  walletId: string,
  connectors: readonly Connector[],
  connect: (params: { connector: Connector }) => void
) {
  const { setPrimaryWallet, walletsInfo } = useWalletStore.getState()
  const wallet = walletsInfo.find((w) => w.id === walletId)
  if (!wallet) return

  const connector = getConnectorById(wallet.connectorId, connectors)
  if (!connector) return

  // handle metamask: skip prompt kalau sudah ada account
  const provider: any = await connector.getProvider()
  const accounts: string[] = await provider.request({ method: "eth_accounts" })

  if (accounts.includes(wallet.address)) {
    // user sudah approve → cukup set primary tanpa connect()
    setPrimaryWallet(wallet.id)
  } else {
    // butuh connect (akan prompt)
    connect({ connector })
    setPrimaryWallet(wallet.id)
  }
}

export async function disconnectWallet(
  walletId: string,
  connectors: readonly Connector[],
  wagmiDisconnect: any
) {
  const { removeWallet, setPrimaryWallet, walletsInfo, primaryWalletId } =
    useWalletStore.getState()

  const wallet = walletsInfo.find((w) => w.id === walletId)
  if (!wallet) return

  const connector = getConnectorById(wallet.connectorId, connectors)

  // --- Step 1: Disconnect dari wagmi ---
  try {
    if (walletsInfo.length > 1) {
      // kalau ada > 1 wallet, coba disconnect connector spesifik
      if (connector && typeof connector.disconnect === "function") {
        await connector.disconnect()
      } else {
        await wagmiDisconnect()
      }
    } else {
      // kalau tinggal 1 wallet → disconnect global (bersihin semua)
      await wagmiDisconnect()
    }
  } catch (err) {
    console.warn("disconnect error", err)
  }

  // --- Step 2: Hapus dari store ---
  removeWallet(walletId)

  // --- Step 3: Handle primary wallet ---
  const remaining = useWalletStore.getState().walletsInfo
  if (walletId === primaryWalletId) {
    if (remaining.length > 0) {
      setPrimaryWallet(remaining[0].id)
    } else {
      setPrimaryWallet(null)
    }
  }
}
