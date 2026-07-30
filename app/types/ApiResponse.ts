/**
 * Standard API Response Structure across all Next.js Route Handlers and Server Actions.
 */
export interface ApiResponse<T = undefined> {
    success: boolean;
    message: string;
    data?: T;
    errors?: Record<string, string[]>; // Field-level validation errors (e.g. from Zod)
    meta?: {
        page?: number;
        limit?: number;
        total?: number;
        totalPages?: number;
    };
}

/**
 * Convenience helper type for successful API responses with data.
 */
export type ApiSuccessResponse<T> = ApiResponse<T> & {
    success: true;
    data: T;
};

/**
 * Convenience helper type for error API responses.
 */
export type ApiErrorResponse = ApiResponse<never> & {
    success: false;
};