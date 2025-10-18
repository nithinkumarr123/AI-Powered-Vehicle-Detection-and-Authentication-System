import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

const TestConnection = () => {
  const [status, setStatus] = useState('Testing...');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    testConnection();
  }, []);

  const testConnection = async () => {
    try {
      setStatus('🔍 Testing Supabase connection...');
      
      // Test 1: Basic connection
      const { data: connectionData, error: connectionError } = await supabase
        .from('fake_vehicle_reports')
        .select('count')
        .limit(1);

      if (connectionError) {
        throw new Error(`Connection failed: ${connectionError.message}`);
      }

      setStatus('✅ Supabase connected! Checking table data...');

      // Test 2: Get all data from the table
      const { data: tableData, error: tableError } = await supabase
        .from('fake_vehicle_reports')
        .select('*');

      if (tableError) {
        throw new Error(`Table access failed: ${tableError.message}`);
      }

      setStatus(`✅ Success! Found ${tableData?.length || 0} records`);
      setData(tableData);

    } catch (err) {
      setStatus('❌ Connection failed');
      setError(err.message);
      console.error('Connection test error:', err);
    }
  };

  return (
    <div style={{ padding: '2rem', background: '#f5f5f5', margin: '1rem', borderRadius: '8px' }}>
      <h3>🔧 Database Connection Test</h3>
      <p><strong>Status:</strong> {status}</p>
      
      {error && (
        <div style={{ background: '#fee', padding: '1rem', borderRadius: '4px', margin: '1rem 0' }}>
          <strong>Error:</strong> {error}
        </div>
      )}
      
      {data && (
        <div style={{ marginTop: '1rem' }}>
          <h4>📊 Table Data:</h4>
          <pre style={{ background: '#fff', padding: '1rem', borderRadius: '4px', overflow: 'auto' }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
      
      <button onClick={testConnection} style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}>
        Retry Test
      </button>
    </div>
  );
};

export default TestConnection;