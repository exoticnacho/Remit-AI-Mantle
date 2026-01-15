import { useReadContract, useAccount } from 'wagmi';
import { CONTRACT_ADDRESSES } from '../config/contracts';
import MockDAIABI from '../abis/MockDAI.json';
import MockUSDTABI from '../abis/MockUSDT.json';

export const useTokenBalance = (tokenSymbol: 'DAI' | 'USDT') => {
    const { address } = useAccount();

    const tokenAddress = tokenSymbol === 'DAI'
        ? CONTRACT_ADDRESSES.MockDAI
        : CONTRACT_ADDRESSES.MockUSDT;

    const abi = (tokenSymbol === 'DAI' ? MockDAIABI : MockUSDTABI) as any;

    const { data: balance, isLoading } = useReadContract({
        address: tokenAddress as `0x${string}`,
        abi: abi.abi || abi,
        functionName: 'balanceOf',
        args: address ? [address] : undefined,
    });

    return {
        balance: balance as bigint | undefined,
        isLoading,
        formatted: balance ? (Number(balance) / 1e18).toFixed(2) : '0.00'
    };
};
