import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminTrades = () => {
  // Data store karne ke liye state
  const [allStores, setAllStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. API se Data Fetch karna
  useEffect(() => {
    fetchTradesData();
  }, []);

  const fetchTradesData = () => {
    // 🚨 Yahan GET request lagani hai jo saare users ka data layegi
    axios.get('http://localhost:8000/api/stores')
      .then((res) => {
        if (res.data && res.data.success) {
          setAllStores(res.data.data); // Postman wale format ke hisaab se
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Admin Fetch Error:", err);
        setLoading(false);
      });
  };

  return (
    <div style={{ padding: '20px', backgroundColor: '#f4f7f6', minHeight: '100vh', fontFamily: 'Arial, sans-serif' }}>
      
      <h2 style={{ color: '#333', borderBottom: '2px solid #ddd', paddingBottom: '10px' }}>
        Admin Panel - User Trade History
      </h2>

      {loading ? (
        <p>Loading Data...</p>
      ) : allStores.length === 0 ? (
        <p>No trade data found.</p>
      ) : (
        // 2. Har ek user ke Store ka Loop chalana
        allStores.map((store, index) => (
          <div key={index} style={{
            backgroundColor: '#fff', 
            margin: '20px 0', 
            borderRadius: '8px', 
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)', 
            overflow: 'hidden'
          }}>
            
            {/* 🟢 HEADER: User Name, User ID, MT5 ID */}
            <div style={{
              backgroundColor: '#1e293b', 
              color: 'white', 
              padding: '15px 20px', 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ margin: '0 0 5px 0' }}>{store.userName || 'Unknown Trader'}</h3>
                <span style={{ fontSize: '12px', color: '#cbd5e1' }}>User ID: {store.userId}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#38bdf8' }}>MT5 ID: {store.mt5Id}</span>
                <br />
                <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Total Trades: {store.trades?.length || 0}</span>
              </div>
            </div>

            {/* 🟢 BODY: Trades ki Table */}
            <div style={{ padding: '15px' }}>
              {store.trades && store.trades.length > 0 ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '2px solid #cbd5e1' }}>
                      <th style={thStyle}>Symbol</th>
                      <th style={thStyle}>Type</th>
                      <th style={thStyle}>Lot Size</th>
                      <th style={thStyle}>Open Price</th>
                      <th style={thStyle}>Close Price</th>
                      <th style={thStyle}>Status</th>
                      <th style={thStyle}>P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {store.trades.map((trade: any, tIndex: number) => (
                      <tr key={tIndex} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={tdStyle}><strong>{trade.symbol}</strong></td>
                        <td style={{ ...tdStyle, color: trade.tradeType === 'BUY' ? 'blue' : 'red', fontWeight: 'bold' }}>
                          {trade.tradeType}
                        </td>
                        <td style={tdStyle}>{trade.lotSize}</td>
                        <td style={tdStyle}>{trade.openPrice}</td>
                        <td style={tdStyle}>{trade.closePrice || '-'}</td>
                        <td style={tdStyle}>{trade.status}</td>
                        <td style={{ ...tdStyle, color: trade.pnl >= 0 ? 'green' : 'red', fontWeight: 'bold' }}>
                          {trade.pnl > 0 ? `+${trade.pnl}` : trade.pnl}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p style={{ color: '#64748b', textAlign: 'center', margin: '20px 0' }}>No trades recorded for this account yet.</p>
              )}
            </div>

          </div>
        ))
      )}
    </div>
  );
};

// Table ke liye choti si styling
const thStyle = { padding: '10px', fontSize: '14px', color: '#334155' };
const tdStyle = { padding: '10px', fontSize: '14px', color: '#475569' };

export default AdminTrades;