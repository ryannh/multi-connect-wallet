import { useConnectModal } from "@rainbow-me/rainbowkit"

export default function ConnectNewWallet() {
  const { openConnectModal } = useConnectModal()

  return (
    <button
      onClick={() => {
        if (openConnectModal) openConnectModal()
      }}
    >
      Connect new wallet
    </button>
  )
}
