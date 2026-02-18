export interface Env {
  ICHTAKA_BASE_API_URL: string;
  ICHTAKA_API_KEY: string;
  CLOUDINARY_CLOUD_NAME: string;
  CLOUDINARY_API_KEY: string;
  CLOUDINARY_API_SECRET: string;
  NEXT_PUBLIC_API_URL: string;
  NODE_ENV: string;
  JWT_SECRET: string;
}

declare global {
  namespace NodeJS {
    interface ProcessEnv extends Env {}
  }
}
