import React, { useEffect, useState } from 'react';
import { IonPage, IonContent, IonIcon } from '@ionic/react';
import { menuController } from '@ionic/core/components';
import { 
  menuOutline, 
  layersOutline, 
  chevronDownOutline, 
  chevronUpOutline // 🚨 Naye Icons Add Kiye
} from 'ionicons/icons';
import axios from 'axios';

const AdminTrades: React.FC = () => {
  const [groupedStores, setGroupedStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // 🚨 NAYA STATE: Yeh track karega ki kaunsa MT5 ID wala box khula (open) hai
  const [expandedCards, setExpandedCards] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    fetchTradesData();
  }, []);

  const fetchTradesData = () => {
    axios.get('https://backend-server-snowy.vercel.app/api/trades/all')
      .then((res) => {
        const allTrades = res.data.data || res.data.trades || res.data || [];
        const groups: any = {};
        
        if (Array.isArray(allTrades)) {
          allTrades.forEach((trade: any) => {
            const mt5 = trade.mt5Id || 'Unknown_MT5';
            
            if (!groups[mt5]) {
              groups[mt5] = {
                userId: trade.userId || 'Unknown_ID',
                mt5Id: mt5,
                userName: trade.userName || `Trader (${String(trade.userId || '').substring(0, 6)}...)`,
                trades: []
              };
            }
            groups[mt5].trades.push(trade);
          });
        }
        
        setGroupedStores(Object.values(groups));
        setLoading(false);
      })
      .catch((err) => {
        console.error("Admin Fetch Error:", err);
        setLoading(false);
      });
  };

  const openMenu = async () => {
    await menuController.open('admin-menu');
  };

  // 🚨 NAYA FUNCTION: Click karne par box ko Open/Close karne ke liye
  const toggleCard = (mt5Id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [mt5Id]: !prev[mt5Id] // Agar open hai toh close kar do, close hai toh open kar do
    }));
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <IonPage>
      <style>{`
        .admin-page-bg { --background: #0b0f19; color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
        
        .header-bar { display: flex; align-items: center; padding: 15px 20px; background: #0b0f19; }
        .menu-btn { font-size: 24px; color: #f8fafc; cursor: pointer; }
        .header-title { flex: 1; text-align: center; font-size: 18px; font-weight: bold; color: #ffffff; padding-right: 24px; }
        
        .trade-card { background: #131826; margin: 20px; border-radius: 8px; border: 1px solid #1f2937; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2); }
        
        /* 🚨 Header me cursor pointer lagaya taaki click karne ka feel aaye */
        .card-header { background: #1e2536; padding: 15px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #2d3748; cursor: pointer; transition: background 0.2s; }
        .card-header:hover { background: #242c3d; } 
        
        .user-name { font-size: 16px; font-weight: bold; color: #ffffff; margin: 0 0 4px 0; }
        .user-id { font-size: 12px; color: #64748b; }
        .mt5-badge { background: #334155; color: #e2e8f0; padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; display: inline-block; }
        .total-trades { font-size: 12px; color: #94a3b8; text-align: right; margin-top: 6px; }
        
        .table-container { overflow-x: auto; padding: 10px 20px 20px; animation: fadeIn 0.3s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }

        .admin-table { width: 100%; border-collapse: collapse; text-align: left; min-width: 600px; margin-top: 10px; }
        .admin-table th { color: #94a3b8; font-size: 12px; padding: 12px 10px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #2d3748; font-weight: 600; }
        .admin-table td { padding: 14px 10px; border-bottom: 1px solid #1e2536; color: #cbd5e1; font-size: 14px; vertical-align: middle; }
        
        .type-buy { color: #38bdf8; font-weight: bold; }
        .type-sell { color: #ef4444; font-weight: bold; }
        .profit-green { color: #22c55e; font-weight: bold; font-size: 15px; }
        .profit-red { color: #ef4444; font-weight: bold; font-size: 15px; }
        .status-badge { background: #334155; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; color: #e2e8f0; }
        .small-text { font-size: 12px; color: #64748b; margin-top: 4px; }
      `}</style>

      <IonContent className="admin-page-bg">
        
        <div className="header-bar">
          <IonIcon icon={menuOutline} className="menu-btn" onClick={openMenu} />
          <div className="header-title">Admin - User Trades</div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', marginTop: '50px', color: '#64748b' }}>Loading trade data...</div>
        ) : groupedStores.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: '50px', color: '#64748b' }}>
            <IonIcon icon={layersOutline} style={{ fontSize: '40px', marginBottom: '10px' }} />
            <p>No trade data found in database.</p>
          </div>
        ) : (
          groupedStores.map((store, index) => {
            // Check kar rahe hain ki current card open hai ya nahi (Default false yani band rahega)
            const isOpen = expandedCards[store.mt5Id] || false;

            return (
              <div className="trade-card" key={index}>
                
                {/* 🚨 YAHAN ONCLICK LAGAYA HAI - Click karte hi Toggle function chalega */}
                <div className="card-header" onClick={() => toggleCard(store.mt5Id)}>
                  <div>
                    <h3 className="user-name">{store.userName}</h3>
                    <div className="user-id">User ID: {store.userId}</div>
                  </div>
                  
                  {/* Right side alignment (MT5, Trades count + Arrow Icon) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div className="mt5-badge">MT5: {store.mt5Id}</div>
                      <div className="total-trades">Total Trades: {store.trades.length}</div>
                    </div>
                    {/* 🚨 ARROW ICON: Open hai toh Up dikhayega, Close hai toh Down dikhayega */}
                    <IonIcon 
                      icon={isOpen ? chevronUpOutline : chevronDownOutline} 
                      style={{ fontSize: '24px', color: '#94a3b8' }} 
                    />
                  </div>
                </div>

                {/* 🚨 TABLE WALA DIV SIRF TABHI RENDER HOGA JAB CARD "OPEN" HOGA */}
                {isOpen && (
                  <div className="table-container">
                    {store.trades.length > 0 ? (
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Symbol & Type</th>
                            <th>Lot Size</th>
                            <th>Prices</th>
                            <th>Status</th>
                            <th>P&L</th>
                          </tr>
                        </thead>
                        <tbody>
                          {store.trades.map((trade: any, tIndex: number) => {
                            const isProfit = trade.pnl >= 0;
                            const isBuy = trade.tradeType?.toUpperCase() === 'BUY';
                            
                            return (
                              <tr key={tIndex}>
                                <td>{formatDate(trade.openTime || trade.createdAt)}</td>
                                <td>
                                  <div style={{ fontWeight: 'bold', color: '#ffffff' }}>{trade.symbol}</div>
                                  <div className="small-text">Type: <span className={isBuy ? 'type-buy' : 'type-sell'}>{trade.tradeType}</span></div>
                                </td>
                                <td style={{ fontWeight: 'bold' }}>{trade.lotSize}</td>
                                <td>
                                  <div>Open: {trade.openPrice}</div>
                                  <div className="small-text">Close: {trade.closePrice || '-'}</div>
                                </td>
                                <td><span className="status-badge">{trade.status || 'OPEN'}</span></td>
                                <td className={isProfit ? 'profit-green' : 'profit-red'}>
                                  {isProfit ? '+' : ''}{trade.pnl ? trade.pnl.toFixed(2) : '0.00'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    ) : (
                      <p style={{ color: '#64748b', textAlign: 'center', margin: '20px 0' }}>No trades recorded for this account yet.</p>
                    )}
                  </div>
                )}
                {/* Table Div yahan khatam */}

              </div>
            );
          })
        )}

      </IonContent>
    </IonPage>
  );
};

export default AdminTrades;