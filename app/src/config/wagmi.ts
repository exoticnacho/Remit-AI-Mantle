import '@rainbow-me/rainbowkit/styles.css';
import {
    getDefaultConfig,
    RainbowKitProvider,
    darkTheme,
} from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import {
    mantleTestnet, // Mantle Sepolia Testnet
} from 'wagmi/chains';
import {
    QueryClient,
} from "@tanstack/react-query";

export const config = getDefaultConfig({
    appName: 'Remit AI (Mantle)',
    projectId: 'YOUR_PROJECT_ID', // Replace with your WalletConnect Project ID
    chains: [mantleTestnet],
    ssr: true,
});

export const queryClient = new QueryClient();

export { RainbowKitProvider, WagmiProvider, darkTheme };
