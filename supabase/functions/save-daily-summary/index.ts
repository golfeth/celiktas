import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Calculate yesterday's date
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    yesterday.setHours(0, 0, 0, 0)

    const startDate = new Date(yesterday)
    const endDate = new Date(yesterday)
    endDate.setHours(23, 59, 59, 999)

    console.log('Calculating daily summary for:', startDate.toISOString())

    // Get all sales data for yesterday
    const { data: stockSalesData, error: stockError } = await supabase
      .from('sales')
      .select(`
        *,
        products (
          id,
          name,
          cost,
          price
        )
      `)
      .gte('sale_date', startDate.toISOString())
      .lte('sale_date', endDate.toISOString())

    if (stockError) throw stockError

    // Get car sales data for yesterday
    const { data: carSalesData, error: carError } = await supabase
      .from('car_sales')
      .select(`
        *,
        products (
          id,
          name,
          cost,
          price
        )
      `)
      .gte('sale_date', startDate.toISOString())
      .lte('sale_date', endDate.toISOString())

    if (carError) throw carError

    // Get service transactions for yesterday
    const { data: serviceData, error: serviceError } = await supabase
      .from('service_transactions')
      .select('*')
      .gte('date', startDate.toISOString().split('T')[0])
      .lte('date', endDate.toISOString().split('T')[0])

    if (serviceError) throw serviceError

    // Get customer payments (balance transactions) for yesterday
    const { data: balanceData, error: balanceError } = await supabase
      .from('balance_transactions')
      .select('*')
      .gte('transaction_date', startDate.toISOString().split('T')[0])
      .lte('transaction_date', endDate.toISOString().split('T')[0])
      .or('type.eq.payment,amount.gt.0')

    if (balanceError) throw balanceError

    // Calculate total income
    const stockSalesIncome = stockSalesData.reduce((sum, sale) => {
      return sum + parseFloat(sale.total_price || 0)
    }, 0)

    const carSalesIncome = carSalesData.reduce((sum, sale) => {
      return sum + parseFloat(sale.total_price || 0)
    }, 0)

    const serviceIncome = serviceData
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)

    // Calculate customer payments income
    const customerPaymentsIncome = balanceData
      .filter(t => t.type === 'payment' || parseFloat(t.amount || 0) > 0)
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)

    const totalIncome = stockSalesIncome + carSalesIncome + serviceIncome + customerPaymentsIncome

    // Calculate total expense
    const serviceExpense = serviceData
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)

    // Get daily expenses
    const { data: expenses, error: expensesError } = await supabase
      .from('daily_expenses')
      .select('*')
      .gte('date', startDate.toISOString().split('T')[0])
      .lte('date', endDate.toISOString().split('T')[0])

    if (expensesError) throw expensesError

    const totalExpense = serviceExpense + (expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0))
    const netAmount = totalIncome - totalExpense

    console.log('Summary calculated:', {
      date: startDate.toISOString().split('T')[0],
      stockSalesIncome,
      carSalesIncome,
      serviceIncome,
      customerPaymentsIncome,
      totalIncome,
      totalExpense,
      netAmount
    })

    // Save to daily_financial_summary table
    const dateStr = startDate.toISOString().split('T')[0]

    const { data: existing } = await supabase
      .from('daily_financial_summary')
      .select('*')
      .eq('date', dateStr)
      .single()

    if (existing) {
      // Update existing record
      const { error: updateError } = await supabase
        .from('daily_financial_summary')
        .update({
          total_income: totalIncome,
          total_expense: totalExpense,
          net_amount: netAmount,
          updated_at: new Date().toISOString()
        })
        .eq('date', dateStr)

      if (updateError) throw updateError
      console.log('Daily summary updated for:', dateStr)
    } else {
      // Insert new record
      const { error: insertError } = await supabase
        .from('daily_financial_summary')
        .insert({
          date: dateStr,
          total_income: totalIncome,
          total_expense: totalExpense,
          net_amount: netAmount,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })

      if (insertError) throw insertError
      console.log('Daily summary saved for:', dateStr)
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Daily summary saved for ${dateStr}`,
        data: {
          date: dateStr,
          totalIncome,
          totalExpense,
          netAmount
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Error saving daily summary:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
