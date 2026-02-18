export interface APIResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
  error?: string | null;
}
