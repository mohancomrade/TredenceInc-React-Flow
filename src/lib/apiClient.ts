import { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, AxiosError } from 'axios';
// import { API_BASE_URL } from '../../vite.config';
import axios from 'axios';

/**
 * Custom API Client Service Class
 * Provides methods for GET, POST, PUT, DELETE operations
 */
class ApiClient {
  private client: AxiosInstance;

  constructor(baseURL: string = "https://69350ecafa8e704dafbcc562.mockapi.io/api/v1") {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * GET request
   * @param url - Endpoint URL (relative to baseURL)
   * @param config - Optional axios request configuration
   * @returns Promise with response data
   */
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.get(url, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * POST request
   * @param url - Endpoint URL (relative to baseURL)
   * @param data - Request body data
   * @param config - Optional axios request configuration
   * @returns Promise with response data
   */
  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.post(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * PUT request
   * @param url - Endpoint URL (relative to baseURL)
   * @param data - Request body data
   * @param config - Optional axios request configuration
   * @returns Promise with response data
   */
  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.put(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * DELETE request
   * @param url - Endpoint URL (relative to baseURL)
   * @param config - Optional axios request configuration
   * @returns Promise with response data
   */
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.delete(url, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Handle errors consistently
   * @param error - Error object
   * @returns Formatted error
   */
  private handleError(error: unknown): Error {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      if (axiosError.response) {
        return new Error(
          `API Error: ${axiosError.response.status} - ${JSON.stringify(axiosError.response.data)}`
        );
      } else if (axiosError.request) {
        return new Error('Network Error: No response received from server');
      }
    }
    return error instanceof Error ? error : new Error('An unknown error occurred');
  }

  /**
   * Get the underlying axios instance for advanced usage
   * @returns AxiosInstance
   */
  getInstance(): AxiosInstance {
    return this.client;
  }

  /**
   * Update default headers
   * @param headers - Headers object to merge with existing headers
   */
  setHeaders(headers: Record<string, string>): void {
    Object.assign(this.client.defaults.headers.common, headers);
  }
}

// Export a singleton instance
export const apiClient = new ApiClient();

// Export the class for custom instances
export default ApiClient;

