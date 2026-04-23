import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL  = 'https://vadubigubidqvyibomgg.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhZHViaWd1YmlkcXZ5aWJvbWdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY3OTU2NTAsImV4cCI6MjA5MjM3MTY1MH0.Q4oqqsS6FTJjmWdWLbvtc0KGJFSq6VbtFdkhF2syzLg';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Todo = {
  id: number;
  text: string;
  completed: boolean;
  user_id: string;
  created_at: string;
};
