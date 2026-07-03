import React, { useEffect, useState } from 'react';
import { IonPage, IonContent, IonIcon } from '@ionic/react';
import { addOutline, pencilOutline, menuOutline } from 'ionicons/icons';
import { menuController } from '@ionic/core/components';
import { Preferences } from '@capacitor/preferences';
import { useHistory } from 'react-router-dom';

// 🚨 Jo Coins humein screen par dikhane hain
const TARGET_SYMBOLS = [
  'BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT',
  'DOGEUSDT', 'SHIBUSDT', 'PEPEUSDT', 'XRPUSDT'
];

interface QuoteData {
  symbol: string;
  bid: string;
  ask: string;
  high: string;
  low: string;
  change: string;
  changePercent: string;
}

const Quotes: React.FC = () => {
  const history = useHistory();
  
  const [quotes, setQuotes] = useState<Record<string, QuoteData>>({});

  const handleCoinClick = async (symbolName: string) => {
    // Native storage mein coin ka naam save karo
    await Preferences.set({
      key: 'activeSymbol',
      value: symbolName,
    });

    history.push('/terminal/charts'); // Apne Charts page ke route par bhej do
  };

  useEffect(() => {
    // 💡 NAYA LOGIC: Sirf apne 8 coins ka halka stream banayenge
    const streams = TARGET_SYMBOLS.map(s => s.toLowerCase() + '@ticker').join('/');
    const ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      const ticker = message.data; // Binance multi-stream mein asli data 'data' key mein hota hai

      if (ticker && ticker.s) {
        setQuotes((prev) => ({
          ...prev,
          [ticker.s]: {
            symbol: ticker.s,
            bid: parseFloat(ticker.b).toFixed(ticker.s.includes('SHIB') || ticker.s.includes('PEPE') ? 8 : 2),
            ask: parseFloat(ticker.a).toFixed(ticker.s.includes('SHIB') || ticker.s.includes('PEPE') ? 8 : 2),
            high: parseFloat(ticker.h).toFixed(2),
            low: parseFloat(ticker.l).toFixed(2),
            change: parseFloat(ticker.p).toFixed(2),
            changePercent: parseFloat(ticker.P).toFixed(2),
          }
        }));
      }
    };

    return () => {
      if (ws.readyState === 1) ws.close(); // Safety cleanup
    };
  }, []);



  const openMenu = async () => {
    await menuController.open('main-menu');
  };

  const formatPrice = (price: string, isUp: boolean) => {
    if (!price) return null;
    const mainPart = price.slice(0, -1);
    const lastDigit = price.slice(-1);
    const colorClass = isUp ? '#3b82f6' : '#ef4444';

    return (
      <span style={{ color: colorClass, fontSize: '18px', fontWeight: 'bold' }}>
        {mainPart}<sup style={{ fontSize: '12px' }}>{lastDigit}</sup>
      </span>
    );
  };

  return (
    <IonPage>
      <style>{`
        .quotes-header { display: flex; justify-content: space-between; align-items: center; padding: 15px; background: #000; border-bottom: 1px solid #1a1a1a; }
        .quotes-header-left { display: flex; align-items: center; gap: 15px; font-size: 20px; color: white; font-weight: 500; }
        .quotes-header-icons { display: flex; gap: 20px; font-size: 22px; color: white; }
        .quote-item { display: flex; justify-content: space-between; padding: 12px 15px; border-bottom: 1px solid #111; background: #000; }
        .quote-left { display: flex; flex-direction: column; gap: 2px; }
        .quote-right { display: flex; flex-direction: column; gap: 2px; text-align: right; }
        .quote-change { font-size: 11px; }
        .change-up { color: #3b82f6; }
        .change-down { color: #ef4444; }
        .quote-symbol { font-size: 16px; font-weight: bold; color: white; }
        .quote-time { font-size: 11px; color: #6b7280; display: flex; align-items: center; gap: 4px; }
        .quote-prices { display: flex; justify-content: flex-end; gap: 15px; }
        .quote-highlow { font-size: 10px; color: #6b7280; display: flex; justify-content: flex-end; gap: 10px; margin-top: 4px; }
      `}</style>

      <IonContent style={{ '--background': '#000' }}>

        <div className="quotes-header">
          <div className="quotes-header-left">
            <IonIcon icon={menuOutline} onClick={openMenu} />
            <span>Quotes</span>
          </div>

        </div>

        <div style={{ paddingBottom: '20px' }}>
          {TARGET_SYMBOLS.map((symbol) => {
            const data = quotes[symbol];
            const currentTime = new Date().toLocaleTimeString('en-US', { hour12: false });

            // 💡 Agar data abhi tak aana shuru nahi hua, toh black screen ki jagah coins dikhao
            if (!data) {
              return (
                <div className="quote-item" key={symbol}>
                  <div className="quote-left">
                    <div className="quote-change" style={{ color: '#6b7280' }}>Loading...</div>
                    <div className="quote-symbol">{symbol}</div>
                    <div className="quote-time">{currentTime} <span>⇌</span></div>
                  </div>
                  <div className="quote-right">
                    <div style={{ color: '#6b7280', fontSize: '14px', marginTop: '10px' }}>Connecting...</div>
                  </div>
                </div>
              );
            }

            const isUp = parseFloat(data.changePercent) >= 0;
            const changeColorClass = isUp ? 'change-up' : 'change-down';

            return (
              <div className="quote-item" key={symbol}>
                <div className="quote-left">
                  <div className={`quote-change ${changeColorClass}`}>
                    {isUp ? '+' : ''}{data.change} {data.changePercent}%
                  </div>
                  <div className="quote-symbol">{data.symbol}</div>
                  <div className="quote-time">
                    {currentTime} <span>⇌</span>
                  </div>
                </div>
                <div className="quote-right">
                  <div className="quote-prices">
                    {formatPrice(data.bid, true)}
                    {formatPrice(data.ask, isUp)}
                  </div>
                  <div className="quote-highlow">
                    <span>L: {data.low}</span>
                    <span>H: {data.high}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Quotes;