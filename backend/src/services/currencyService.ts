import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const EXCHANGE_RATE_API_BASE_URL = 'https://api.exchangerate-api.com/v4/latest/';
const API_KEY = process.env.EXCHANGE_RATE_API_KEY; // Not always required for free tiers, but good practice

/**
 * Fetches current exchange rates for a given base currency.
 * @param baseCurrency - The base currency code (e.g., 'USD', 'EUR').
 * @returns A promise that resolves to an object containing exchange rates.
 */
export const getExchangeRates = async (baseCurrency: string = 'USD'): Promise<Record<string, number>> => {
  try {
    const response = await axios.get(`${EXCHANGE_RATE_API_BASE_URL}${baseCurrency}`);
    if (response.data && response.data.rates) {
      return response.data.rates;
    } else {
      throw new Error('Invalid response structure from exchange rate API.');
    }
  } catch (error: any) {
    console.error(`Error fetching exchange rates for ${baseCurrency}:`, error.message);
    throw new Error('Failed to fetch currency exchange rates.');
  }
};
