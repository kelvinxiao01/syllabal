import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SK!

export const supabase = createClient(supabaseUrl, supabaseKey)
