import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../utils/api';

const Debug = () => {
    const [envVars, setEnvVars] = useState({});
    const [testResults, setTestResults] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Check environment variables
        setEnvVars({
            REACT_APP_SUPABASE_URL: process.env.REACT_APP_SUPABASE_URL ? 'SET' : 'NOT SET',
            REACT_APP_SUPABASE_ANON_KEY: process.env.REACT_APP_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET',
            NODE_ENV: process.env.NODE_ENV
        });
    }, []);

    const runTests = async () => {
        setLoading(true);
        const results = {};

        try {
            // Test 1: Basic dashboard summary
            const dashboardResult = await dashboardAPI.getDashboardSummary({
                startDate: new Date(),
                endDate: new Date()
            });
            results.dashboardSummary = {
                success: true,
                hasData: !!dashboardResult.data,
                keys: Object.keys(dashboardResult.data || {})
            };
        } catch (error) {
            results.dashboardSummary = {
                success: false,
                error: error.message
            };
        }

        try {
            // Test 2: Financial summary daily
            const dailySummary = await dashboardAPI.getFinancialSummaryByPeriod('daily');
            results.financialSummaryDaily = {
                success: true,
                hasData: !!dailySummary.data,
                dataLength: dailySummary.data?.dailyData?.length || 0,
                totalIncome: dailySummary.data?.totalIncome || 0
            };
        } catch (error) {
            results.financialSummaryDaily = {
                success: false,
                error: error.message
            };
        }

        try {
            // Test 3: Financial summary weekly
            const weeklySummary = await dashboardAPI.getFinancialSummaryByPeriod('weekly');
            results.financialSummaryWeekly = {
                success: true,
                hasData: !!weeklySummary.data,
                dataLength: weeklySummary.data?.dailyData?.length || 0,
                totalIncome: weeklySummary.data?.totalIncome || 0
            };
        } catch (error) {
            results.financialSummaryWeekly = {
                success: false,
                error: error.message
            };
        }

        try {
            // Test 4: Financial summary monthly
            const monthlySummary = await dashboardAPI.getFinancialSummaryByPeriod('monthly');
            results.financialSummaryMonthly = {
                success: true,
                hasData: !!monthlySummary.data,
                dataLength: monthlySummary.data?.dailyData?.length || 0,
                totalIncome: monthlySummary.data?.totalIncome || 0
            };
        } catch (error) {
            results.financialSummaryMonthly = {
                success: false,
                error: error.message
            };
        }

        setTestResults(results);
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">Production Debug Panel</h1>

                {/* Environment Variables */}
                <div className="bg-white p-6 rounded-lg shadow mb-6">
                    <h2 className="text-xl font-bold mb-4">Environment Variables</h2>
                    <div className="space-y-2">
                        {Object.entries(envVars).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                                <span className="font-mono">{key}:</span>
                                <span className={value === 'SET' ? 'text-green-600' : 'text-red-600'}>
                                    {value}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Test Results */}
                <div className="bg-white p-6 rounded-lg shadow mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">API Test Results</h2>
                        <button
                            onClick={runTests}
                            disabled={loading}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
                        >
                            {loading ? 'Running...' : 'Run Tests'}
                        </button>
                    </div>

                    {Object.entries(testResults).map(([testName, result]) => (
                        <div key={testName} className="mb-4 p-4 border rounded">
                            <h3 className="font-bold mb-2">{testName}</h3>
                            {result.success ? (
                                <div className="text-green-600">
                                    <p>✓ Success</p>
                                    {result.hasData && <p>✓ Has Data</p>}
                                    {result.keys && <p>Keys: {result.keys.join(', ')}</p>}
                                    {result.dataLength !== undefined && <p>Data Length: {result.dataLength}</p>}
                                    {result.totalIncome !== undefined && <p>Total Income: {result.totalIncome}</p>}
                                </div>
                            ) : (
                                <div className="text-red-600">
                                    <p>✗ Failed</p>
                                    <p className="font-mono text-sm">{result.error}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Instructions */}
                <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-lg">
                    <h2 className="text-xl font-bold mb-4 text-yellow-800">Troubleshooting Instructions</h2>
                    <ol className="list-decimal list-inside space-y-2 text-yellow-900">
                        <li>If environment variables are NOT SET:
                            <ul className="list-disc list-inside ml-4 mt-2">
                                <li>Go to Vercel Dashboard → Your Project → Settings → Environment Variables</li>
                                <li>Add: REACT_APP_SUPABASE_URL = https://wfapschtpremfjtqebmz.supabase.co</li>
                                <li>Add: REACT_APP_SUPABASE_ANON_KEY = (your production anon key from .env.production)</li>
                                <li>Redeploy the project</li>
                            </ul>
                        </li>
                        <li>If API tests fail:
                            <ul className="list-disc list-inside ml-4 mt-2">
                                <li>Check Supabase project URL is correct</li>
                                <li>Check if the database has the daily_financial_summary table</li>
                                <li>Check if there's data in the database</li>
                            </ul>
                        </li>
                        <li>If financial summary returns empty data:
                            <ul className="list-disc list-inside ml-4 mt-2">
                                <li>The cron job might not be running to populate daily_financial_summary</li>
                                <li>Or there's no transaction data in the database</li>
                            </ul>
                        </li>
                    </ol>
                </div>
            </div>
        </div>
    );
};

export default Debug;
