import { createEnv } from "@t3-oss/env-core";
import * as z from "zod";

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_BASE_URL: z.url().default("http://localhost:3000"),
    VITE_SUPABASE_ANON_KEY: z.string().min(1),
    VITE_SUPABASE_URL: z.string().url(),
  },
  runtimeEnv: import.meta.env,
});
