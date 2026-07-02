import "dotenv/config";
import { z } from "zod";
const schema = z.object({
    DATABASE_URL: z.string().min(1),
    JWT_SECRET: z.string().min(16).default("dev-secret-change-before-production"),
    JWT_EXPIRES_IN: z.string().default("7d"),
    CLIENT_URL: z.string().default("http://localhost:5173"),
    PORT: z.coerce.number().default(5000),
    OPENAI_API_KEY: z.string().optional(),
    OPENAI_MODEL: z.string().default("gpt-5.5"),
    DEMO_EMAIL: z.string().email().default("demo@finpilot.app"),
    DEMO_PASSWORD: z.string().default("DemoPass123!"),
});
export const env = schema.parse(process.env);
