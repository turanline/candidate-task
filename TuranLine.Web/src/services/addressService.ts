import axios from 'axios';
import { Address, AddressCreateDto, AddressUpdateDto, BulkImportDto, ImportResultDto } from '@/types/address';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://turanline-deneme-v2-production.up.railway.app/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Request interceptor for error handling
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to: ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    console.error('Request URL:', error.config?.url);
    console.error('Request Method:', error.config?.method);
    return Promise.reject(error);
  }
);

export const addressService = {
  // Get all addresses with pagination
  async getAddresses(page: number = 1, pageSize: number = 10): Promise<Address[]> {
    const response = await api.get(`/addresses?page=${page}&pageSize=${pageSize}`);
    return response.data;
  },

  // Get address by ID
  async getAddress(id: string): Promise<Address> {
    const response = await api.get(`/addresses/${id}`);
    return response.data;
  },

  // Create new address
  async createAddress(address: AddressCreateDto): Promise<Address> {
    const response = await api.post('/addresses', address);
    return response.data;
  },

  // Update address
  async updateAddress(id: string, address: AddressUpdateDto): Promise<Address> {
    const response = await api.put(`/addresses/${id}`, address);
    return response.data;
  },

  // Delete address
  async deleteAddress(id: string): Promise<void> {
    await api.delete(`/addresses/${id}`);
  },

  // Bulk import addresses
  async importAddresses(importData: BulkImportDto): Promise<ImportResultDto[]> {
    const response = await api.post('/addresses/import', importData);
    return response.data;
  },
};

export default addressService;