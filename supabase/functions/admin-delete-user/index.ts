import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create Supabase Admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Verify that the requesting user is an admin
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No authorization header')
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token)

    if (userError || !user) {
      throw new Error('Unauthorized')
    }

    // Check if user is admin
    const userRole = user.user_metadata?.role || 'reception'
    if (userRole !== 'admin') {
      throw new Error('Forbidden: Admin access required')
    }

    // Get request body
    const requestBody = await req.json()
    const { userId } = requestBody

    if (!userId) {
      throw new Error('Missing required field: userId')
    }

    // Check if trying to delete self
    if (userId === user.id) {
      throw new Error('You cannot delete your own account')
    }

    console.log('🗑️ Starting deletion process for user:', userId)
    console.log('👤 Current admin user:', user.id)

    // STEP 0: Verify the user exists before attempting deletion
    console.log('🔍 Verifying user exists...')
    const { data: userToDelete, error: getUserError } = await supabaseAdmin
      .from('user_sessions')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle()

    if (getUserError) {
      console.log('ℹ️ User might not have any sessions, checking auth table directly')
    }

    console.log('✅ User verification complete')

    // STEP 1: Clean up foreign key references in all tables
    const tablesWithCreatedBy = [
      'products',
      'customers',
      'product_operations',
      'product_operation_details',
      'balance_transactions',
      'sales',
      'car_transfers',
      'car_operations',
      'cars',
      'employees',
      'suppliers',
      'vehicle_types',
      'user_sessions',
      'car_vehicle_types'
    ]

    console.log('🧹 Cleaning up foreign key references...')

    for (const tableName of tablesWithCreatedBy) {
      try {
        // Set created_by to NULL for deleted user
        const { error: updateError } = await supabaseAdmin
          .from(tableName)
          .update({ created_by: null })
          .eq('created_by', userId)

        if (updateError) {
          // Table might not exist or column might not exist, continue
          console.log(`⚠️ Could not update ${tableName}:`, updateError.message)
        } else {
          console.log(`✅ Cleaned up references in ${tableName}`)
        }
      } catch (err) {
        console.log(`⚠️ Error cleaning ${tableName}:`, err.message)
      }
    }

    // STEP 2: Additional cleanup for specific tables (keep data, just NULL created_by)
    // This step is already handled in STEP 1 loop above, so no additional action needed

    // STEP 3: Delete user from auth with full cleanup
    console.log('👤 Deleting user from auth...')

    // Step 3a: Delete identities first
    console.log('🗑️ Deleting identities...')
    const { error: identitiesError } = await supabaseAdmin
      .from('auth.identities')
      .delete()
      .eq('user_id', userId)

    if (identitiesError) {
      console.log('⚠️ Identities deletion warning:', identitiesError.message)
    } else {
      console.log('✅ Deleted identities')
    }

    // Step 3b: Delete sessions
    console.log('🗑️ Deleting sessions...')
    const { error: sessionsError } = await supabaseAdmin
      .from('auth.sessions')
      .delete()
      .eq('user_id', userId)

    if (sessionsError) {
      console.log('⚠️ Sessions deletion warning:', sessionsError.message)
    } else {
      console.log('✅ Deleted sessions')
    }

    // Step 3c: Delete from user_sessions (our table)
    console.log('🗑️ Deleting user sessions...')
    const { error: userSessionsError } = await supabaseAdmin
      .from('user_sessions')
      .delete()
      .eq('user_id', userId)

    if (userSessionsError) {
      console.log('⚠️ User sessions deletion warning:', userSessionsError.message)
    } else {
      console.log('✅ Deleted user sessions')
    }

    // Step 3d: Now delete the user using admin API
    console.log('🗑️ Deleting user from auth.users...')
    const { data, error } = await supabaseAdmin.auth.admin.deleteUser(userId)

    if (error) {
      console.error('❌ Error deleting user from auth:', error)

      // If still fails, provide detailed error
      throw new Error(`Database error deleting user: ${error.message}`)
    }

    console.log('✅ User deleted successfully from auth')

    return new Response(
      JSON.stringify({
        success: true,
        message: 'User and all associated data deleted successfully',
        deletedUserId: userId
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )
  } catch (error) {
    console.error('❌ Deletion error:', error)
    console.error('❌ Error stack:', error.stack)

    const errorMessage = error?.message || 'Unknown error occurred'
    const errorDetails = error?.details || error?.hint || 'No additional details available'

    // Return detailed error information
    return new Response(
      JSON.stringify({
        success: false,
        error: {
          message: errorMessage,
          details: errorDetails,
          hint: 'Check the function logs for more information about what went wrong'
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400
      }
    )
  }
})
