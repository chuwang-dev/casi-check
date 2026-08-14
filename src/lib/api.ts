export type ApiResponse<T> = {
  success: boolean;
  error?: string;
  data?: T;
};

export function ok<T>(data: T): ApiResponse<T> {
  return { success: true, data };
}

export function fail<T>(message: string): ApiResponse<T> {
  return { success: false, error: message };
}
