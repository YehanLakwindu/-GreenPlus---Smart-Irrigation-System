import 'react-native-get-random-values';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nakkdwjbpqfexrasmsei.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ha2tkd2picHFmZXhyYXNtc2VpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE5ODMzMTAsImV4cCI6MjA2NzU1OTMxMH0.h2UG-qpbFc6PAhIlMVpZ4nCtStWsTl7HgvjvfEj9Ye4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Device ID for GreenPlus system
export const DEVICE_ID = 'greenplus_001';