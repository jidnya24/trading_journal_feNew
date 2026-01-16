import apiClient from './apiClient';

// --------------------
// Types
// --------------------
export interface CreateTradeDto {
    market?: string;
    assetType?: 'Equity' | 'Options' | 'Futures' | 'Crypto' | 'Forex';
    timeframe?: '1m' | '5m' | '15m' | '1H' | 'Daily';
    strategyMethod?: 'Zone Breakout' | 'EMA Pullback' | 'Liquidity Sweep';
    plannedStopLoss?: number;
    plannedTarget?: number;
    actualExitPrice?: number;
    riskRewardPlanned?: string;
    riskRewardAchieved?: string;
    followedStopLoss?: boolean;
    emotionalStateDuring?: string[];
    emotionalStateAfter?: string;
    confidenceLevel?: number;
    mistakesMade?: string[];
    rulesFollowed?: number;
    profitOrLoss?: 'Profit' | 'Loss';
}

export interface Trade extends CreateTradeDto {
    id: string;            // UI expects this
    tradeDate: string;     // Used for filtering & display
    images: string[];
    createdAt: string;
    updatedAt: string;
}

export interface TradeStatistics {
    totalTrades: number;
    profitTrades: number;
    lossTrades: number;
    winRate: string;
}

// --------------------
// API Service
// --------------------
class TradeService {

    // Create a new trade with images
    async createTrade(
        tradeData: CreateTradeDto,
        images?: File[]
    ): Promise<Trade> {
        const formData = new FormData();

        Object.entries(tradeData).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                value.forEach((item) => formData.append(key, item));
            } else if (value !== undefined && value !== null) {
                formData.append(key, String(value));
            }
        });

        images?.forEach((image) => {
            formData.append('images', image);
        });

        const response = await apiClient.post<any>('/trades', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });

        return {
            ...response.data,
            id: response.data.tradeId,
            tradeDate: response.data.createdAt,
        };
    }

    // Get all trades (✅ FIXED)
    async getAllTrades(): Promise<Trade[]> {
        const response = await apiClient.get<any[]>('/trades');

        return response.data.map((trade) => ({
            ...trade,
            id: trade.tradeId,          // ✅ normalize id
            tradeDate: trade.createdAt, // ✅ normalize date for UI
        }));
    }

    // Get single trade
    async getTradeById(id: string): Promise<Trade> {
        const response = await apiClient.get<any>(`/trades/${id}`);

        return {
            ...response.data,
            id: response.data.tradeId,
            tradeDate: response.data.createdAt,
        };
    }

    // Get trade statistics
    async getTradeStatistics(): Promise<TradeStatistics> {
        const response =
            await apiClient.get<TradeStatistics>('/trades/statistics');
        return response.data;
    }

    // Update trade
    async updateTrade(
        id: string,
        tradeData: Partial<CreateTradeDto>,
        images?: File[]
    ): Promise<Trade> {
        const formData = new FormData();

        Object.entries(tradeData).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                if (Array.isArray(value)) {
                    value.forEach((item) => formData.append(key, item));
                } else {
                    formData.append(key, String(value));
                }
            }
        });

        images?.forEach((image) => {
            formData.append('images', image);
        });

        const response = await apiClient.patch<any>(
            `/trades/${id}`,
            formData,
            {
                headers: { 'Content-Type': 'multipart/form-data' },
            }
        );

        return {
            ...response.data,
            id: response.data.tradeId,
            tradeDate: response.data.createdAt,
        };
    }

    // Delete trade
    async deleteTrade(id: string): Promise<void> {
        await apiClient.delete(`/trades/${id}`);
    }

    // Get trades by date range
    async getTradesByDateRange(
        startDate: Date,
        endDate: Date
    ): Promise<Trade[]> {
        const response = await apiClient.get<any[]>('/trades', {
            params: {
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
            },
        });

        return response.data.map((trade) => ({
            ...trade,
            id: trade.tradeId,
            tradeDate: trade.createdAt,
        }));
    }

    // Get trades by profit/loss
    async getTradesByProfitLoss(
        profitOrLoss: 'Profit' | 'Loss'
    ): Promise<Trade[]> {
        const response = await apiClient.get<any[]>('/trades', {
            params: { profitOrLoss },
        });

        return response.data.map((trade) => ({
            ...trade,
            id: trade.tradeId,
            tradeDate: trade.createdAt,
        }));
    }
}

export const tradeService = new TradeService();
export default tradeService;
