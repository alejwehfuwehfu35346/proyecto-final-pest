import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://htorhagwrrzorqrkmlgt.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0b3JoYWd3cnJ6b3JxcmttbGd0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4NzMyMTYsImV4cCI6MjA3ODQ0OTIxNn0.SGEeqFnLRhhaJX_QKs61M_qD7pdFwL1A31dKV6ljVGE'

export const supabase = createClient(supabaseUrl, supabaseKey)