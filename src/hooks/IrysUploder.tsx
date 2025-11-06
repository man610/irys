import { WebUploader } from "@irys/web-upload";
import { WebEthereum } from "@irys/web-upload-ethereum";
import { ViemV2Adapter } from "@irys/web-upload-ethereum-viem-v2";
import { createPublicClient, createWalletClient, custom, http } from "viem";
import { sepolia } from "viem/chains";

export const getIrysUploader = async () => {
  const [account] = await window.ethereum.request({
    method: "eth_requestAccounts",
  });
  const walletClient = createWalletClient({
    account,
    chain: sepolia,
    transport: custom(window.ethereum),
  });

  const publicClient = createPublicClient({
    chain: sepolia,
    transport: http("https://sepolia.infura.io/v3/2XSBGQE0jmRLEScct3FfrgIaHfE"),
  });

  const irysUploader = await WebUploader(WebEthereum,).withAdapter(
    ViemV2Adapter(walletClient, { publicClient })
  ).devnet();

  return irysUploader;
};
