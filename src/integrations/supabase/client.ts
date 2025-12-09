/**
 * ============================================
 * SUPABASE CLIENT - COMMENTED OUT FOR MONGODB
 * ============================================
 * 
 * This file contains the Supabase client configuration.
 * Currently disabled in favor of MongoDB authentication.
 * 
 * To switch back to Supabase:
 * 1. Uncomment the code below
 * 2. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env
 * 3. Update the auth context to use Supabase auth
 * 4. Comment out or remove MongoDB-related code in:
 *    - app/api/auth/* routes
 *    - src/lib/auth.ts
 *    - src/models/User.ts
 *    - src/lib/mongodb.ts
 */

// import { createClient } from '@supabase/supabase-js';
// import type { Database } from './types';

// const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
// const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
//   throw new Error('Missing Supabase environment variables');
// }

// // Import the supabase client like this:
// // import { supabase } from "@/integrations/supabase/client";

// export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
//   auth: {
//     storage: typeof window !== 'undefined' ? window.localStorage : undefined,
//     persistSession: true,
//     autoRefreshToken: true,
//   }
// });

// Placeholder export to prevent import errors while Supabase is disabled
// Remove this when switching back to Supabase
export const supabase: any = null;
