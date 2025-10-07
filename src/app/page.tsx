// "use client"

// import { useWalletStore } from "@/store/wallet-store"
// import { ConnectButton } from "@rainbow-me/rainbowkit"

// import MultiWalletManager from "@/components/multi-wallet-manager"

// // import { useEffect, useState } from "react"
// // import { ConnectButton } from "@rainbow-me/rainbowkit"
// // import { useAccount } from "wagmi"

// // import ConnectNewWallet from "@/components/ui/connect-button"
// // import MultiWalletManager from "@/components/multi-wallet-manager"

// // export default function Home() {
// //   const [wallets, setWallets] = useState<any[]>([])
// //   const { address, connector, isConnected } = useAccount()

// //   // Saat user connect via RainbowKit (default button), simpan ke list
// //   const handleAddWallet = () => {
// //     if (isConnected && address && connector) {
// //       const already = wallets.find((w) => w.address === address)
// //       if (!already) {
// //         setWallets([
// //           ...wallets,
// //           { address, connector: connector.name, chain: connector.id },
// //         ])
// //       }
// //     }
// //   }

// //   useEffect(() => {
// //     if (isConnected && address && !wallets.includes(address)) {
// //       setWallets((prev) => [...prev, address])
// //     }
// //   }, [isConnected, address])

// //   return (
// //     <div className="space-y-4 p-6">
// //       <h1 className="text-2xl font-bold">Multi-Wallet PoC</h1>

// //       <ConnectButton />

// //       {isConnected && <MultiWalletManager />}

// //       {/* List semua wallet yang sudah tersimpan */}
// //       {/* <div className="mt-4">
// //         <h2 className="font-bold">Connected Wallets</h2>
// //         <ul className="space-y-2">
// //           {wallets.map((w, i) => (
// //             <li
// //               key={i}
// //               className="flex justify-between rounded border p-2 text-sm"
// //             >
// //               <span>{w.address}</span>
// //               <span className="text-gray-500">{w.connector}</span>
// //             </li>
// //           ))}
// //         </ul>
// //       </div> */}
// //     </div>
// //   )
// // }

// export default function HomePage() {
//   const { walletsInfo, primaryWalletId } = useWalletStore()

//   return (
//     <main className="flex min-h-screen flex-col items-center justify-center p-6">
//       <h1 className="mb-6 text-2xl font-bold">Multi-Wallet PoC</h1>

//       {/* Komponen manager */}
//       <MultiWalletManager />

//       {/* Info state global */}
//       <div className="mt-6 w-full max-w-lg rounded-lg border bg-gray-50 p-4">
//         <h2 className="mb-2 font-semibold">Debug State</h2>
//         <pre className="whitespace-pre-wrap text-xs">
//           {JSON.stringify(
//             {
//               primaryWalletId,
//               wallets: walletsInfo.map((w) => ({
//                 id: w.id,
//                 address: w.address,
//                 chainId: w.id,
//               })),
//             },
//             null,
//             2
//           )}
//         </pre>
//       </div>
//     </main>
//   )
// }

"use client"

import { useWalletStore } from "@/store/wallet-store"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { useAccount, useConnect, useDisconnect, useSignMessage } from "wagmi"

import {
  addWalletFromConnector,
  disconnectWallet,
  getConnectorById,
  switchWallet,
} from "@/lib/utils"
import { useMultiConnect } from "@/hooks/useMultiConnect"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  const { walletsInfo, primaryWalletId, removeWallet, setPrimaryWallet } =
    useWalletStore()
  const { address, isConnected, connector } = useAccount()
  const { connectors, connect, connectAsync } = useConnect()
  const { disconnect } = useDisconnect()
  const { signMessage } = useSignMessage()

  const { connectNewWallet } = useMultiConnect()

  return (
    <main className="p-6">
      <h1 className="mb-4 text-xl font-bold">Multi Wallet PoC</h1>

      {/* <ConnectButton /> */}

      {/* {!isConnected ? (
        <div>
          <h2 className="mb-2 font-semibold">Connect Wallet</h2>
          {connectors.map((connector) => (
            <button
              key={connector.id}
              className="mr-2 rounded border px-3 py-2"
              onClick={() => connectNewWallet(connector)}
            >
              {connector.name}
            </button>
          ))}
        </div>
      ) : ( */}
      <div>
        {isConnected && (
          <div className="mb-2" onClick={() => disconnect()}>
            Active (wagmi): <b>{address}</b>
          </div>
        )}

        {/* <button
            className="rounded border bg-blue-600 px-3 py-2 text-white"
            onClick={() => {
              const available = connectors.find(
                (c) =>
                  c.id !==
                  walletsInfo.find((w) => w.id === address)?.connector.id
              )
              if (available) connectNewWallet(available)
            }}
          >
            Connect New Wallet
          </button> */}
        {walletsInfo.length === 0 ? (
          <div>Connect Wallet</div>
        ) : (
          <div>Add Connect Wallet</div>
        )}
        <br />
        {connectors.map((connector) => (
          <button
            key={connector.id}
            className="mr-2 rounded border px-3 py-2"
            onClick={() => addWalletFromConnector(connector, connectAsync)} //connectNewWallet(connector)}
          >
            {connector.name}
          </button>
        ))}

        <div className="flex items-center justify-center">
          <div className="flex w-[800px] flex-col">
            {walletsInfo.length > 0 && (
              <h2 className="mt-4 font-semibold">Stored Wallets</h2>
            )}
            <ul className="list-disc pl-5">
              {walletsInfo.map((w) => (
                <div
                  className="my-1 flex flex-row items-center justify-between gap-2"
                  key={w.id}
                >
                  <div className="w-[800px]">
                    {w.address} - {w.provider}
                  </div>
                  <div className="flex flex-row items-center justify-end gap-2">
                    {w.id === primaryWalletId ? (
                      <div className="flex h-[40px] w-[120px] items-center justify-center">
                        (Primary)
                      </div>
                    ) : (
                      <Button
                        onClick={() => {
                          // setPrimaryWallet(w.id)
                          // const conn = getConnectorById(w.connectorId, connectors)
                          // if (conn) {
                          //   connect({ connector: conn })
                          // }
                          switchWallet(w.id, connectors, connect)
                        }}
                      >
                        Switch here
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      onClick={() =>
                        disconnectWallet(w.id, connectors, disconnect)
                      }
                    >
                      Disconnect
                    </Button>
                  </div>
                </div>
              ))}
            </ul>
          </div>
        </div>

        {isConnected && (
          <Button
            onClick={() => {
              signMessage({ message: "Hello sign" })
            }}
          >
            Sign message
          </Button>
        )}
      </div>
      {/* )} */}
    </main>
  )
}
