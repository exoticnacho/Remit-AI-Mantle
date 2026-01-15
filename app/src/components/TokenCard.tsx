import React from 'react';
import { Coins, DollarSign, MoreHorizontal } from 'lucide-react';

interface TokenCardProps {
    symbol: 'USDT' | 'DAI';
}

const TokenCard: React.FC<TokenCardProps> = ({ symbol }) => {
    const config = {
        USDT: {
            name: 'Tether',
            icon: DollarSign,
            balance: '0.00',
            usd: '0.00',
            color: '#26A17B',
        },
        DAI: {
            name: 'Dai',
            icon: Coins,
            balance: '0.00',
            usd: '0.00',
            color: '#F5AC37',
        },
    };

    const token = config[symbol];
    const Icon = token.icon;

    return (
        <div className="premium-card p-6 flex items-center justify-between group cursor-pointer">
            <div className="flex items-center gap-4">
                <div
                    className="w-14 h-14 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${token.color}15` }}
                >
                    <Icon size={24} style={{ color: token.color }} strokeWidth={2.5} />
                </div>
                <div>
                    <p className="text-body font-bold mb-0.5">{symbol}</p>
                    <p className="text-caption">{token.name}</p>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <div className="text-right">
                    <p className="text-body font-bold mb-0.5">{token.balance} {symbol}</p>
                    <p className="text-caption">${token.usd} USD</p>
                </div>
                <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreHorizontal size={18} color="#8E8E93" />
                </button>
            </div>
        </div>
    );
};

export default TokenCard;
