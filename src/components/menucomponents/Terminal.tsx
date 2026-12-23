import React, { useEffect, useState, useRef } from 'react';
import { IonPage, IonContent, IonIcon, useIonToast, useIonViewWillEnter } from '@ionic/react';
import { menuController } from '@ionic/core/components';
import { useSelector } from 'react-redux';
import { Preferences } from '@capacitor/preferences';
import { createChart, ColorType, LineStyle, Time } from 'lightweight-charts';
import {
  caretUpOutline,
  caretDownOutline,
  menuOutline
} from 'ionicons/icons';
import './Terminal.css';
import axios from 'axios';

const BINANCE_TIMEFRAMES: { [key: string]: string } = {
  'M1': '1m', 'M5': '5m', 'M15': '15m', 'M30': '30m',
  'H1': '1h', 'H4': '4h', 'D1': '1d', 'W1': '1w', 'MN': '1M'
};

const Terminal: React.FC = () => {
  const { user: currentUser } = useSelector((state: any) => state.auth);
  
  const [currentSymbol, setCurrentSymbol] = useState<string>('BTCUSDT');
  const [livePrice, setLivePrice] = useState<number>(0);
  
  // 🚨 CHANGE 1: Lot size ko string banaya taaki manually typing smooth ho
  const [lotSize, setLotSize] = useState<string>('0.08'); 
  
  const [activeTimeframe, setActiveTimeframe] = useState<string>('M15');
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [candleCountdown, setCandleCountdown] = useState<string>('00:00');

  const timeframes = Object.keys(BINANCE_TIMEFRAMES);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [presentToast] = useIonToast();

  useIonViewWillEnter(() => {
    const loadSavedSymbol = async () => {
      const { value } = await Preferences.get({ key: 'activeSymbol' });
      if (value) {
        setCurrentSymbol(value);
      }
    };
    loadSavedSymbol();
  });

  const isMemeCoin = currentSymbol.includes('SHIB') || currentSymbol.includes('PEPE');
  const decimals = isMemeCoin ? 8 : 2;
  const spreadAmount = isMemeCoin ? 0.00000001 : 0.50;

  const sellPrice = livePrice.toFixed(decimals);
  const buyPrice = (livePrice + spreadAmount).toFixed(decimals);

  const handleTrade = async (type: string) => {
    const currentTradePrice = type === 'BUY' ? buyPrice : sellPrice;
    let { value: activeMt5Id } = await Preferences.get({ key: 'activeMt5Id' });
    
    if (!activeMt5Id) {
      activeMt5Id = localStorage.getItem('activeMt5Id');
    }

    const userId = currentUser?.id || currentUser?._id || currentUser?.user?.id;
    const userName = currentUser?.firstName || currentUser?.name || currentUser?.user?.firstName || 'Trader';

    // 🚨 CHANGE 2: String ko Number mein convert karke trade lagayenge
    const finalLotSize = parseFloat(lotSize);

    if (!activeMt5Id || !userId) {
      presentToast({ message: "Error: No Account Selected!", duration: 2000, color: 'danger' });
      return;
    }

    if (isNaN(finalLotSize) || finalLotSize < 0.01) {
      presentToast({ message: "Invalid Lot Size!", duration: 2000, color: 'danger' });
      return;
    }

    try {
      const response = await axios.post('https://backend-server-snowy.vercel.app/api/trades/open', {
        userId: userId,
        userName: userName,
        mt5Id: activeMt5Id,
        symbol: currentSymbol,
        tradeType: type,
        lotSize: finalLotSize, // Yahan final number jayega
        openPrice: parseFloat(currentTradePrice)
      });

      if (response.data.success) {
        presentToast({
          message: `${type} ${finalLotSize} ${currentSymbol} Placed at ${currentTradePrice}`,
          duration: 2000,
          position: 'bottom',
          color: type === 'BUY' ? 'success' : 'danger',
          cssClass: 'custom-toast'
        });
      }
    } catch (error) {
      console.error("Trade fail ho gayi:", error);
      presentToast({
        message: "Order Failed! Check Console.",
        duration: 2000,
        color: 'dark',
        position: 'bottom'
      });
    }
  };

  // 🚨 CHANGE 3: Logic to handle onBlur (focus hatne par auto-correct format)
  const handleLotBlur = () => {
    let val = parseFloat(lotSize);
    if (isNaN(val) || val < 0.01) val = 0.01;
    setLotSize(val.toFixed(2));
  };

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      autoSize: true, 
      layout: {
        background: { type: ColorType.Solid, color: '#000000' },
        textColor: '#D9D9D9',
      },
      grid: {
        vertLines: { color: '#2b2b2b', style: LineStyle.Dashed },
        horzLines: { color: '#2b2b2b', style: LineStyle.Dashed },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#00bfa5',
      downColor: '#ff5252',
      borderVisible: false,
      wickUpColor: '#00bfa5',
      wickDownColor: '#ff5252',
    });

    const binanceInterval = BINANCE_TIMEFRAMES[activeTimeframe];

    fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${currentSymbol}&interval=${binanceInterval}&limit=1000`)
      .then((res) => res.json())
      .then((data) => {
        const formattedData = data.map((d: any) => ({
          time: d[0] / 1000, 
          open: parseFloat(d[1]),
          high: parseFloat(d[2]),
          low: parseFloat(d[3]),
          close: parseFloat(d[4]),
        }));
        candlestickSeries.setData(formattedData);
        setLivePrice(parseFloat(data[data.length - 1][4])); 
      })
      .catch((err) => console.error("History Fetch Error:", err));

    const wsStreamName = currentSymbol.toLowerCase();
    const ws = new WebSocket(`wss://data-stream.binance.vision/ws/${wsStreamName}@kline_${binanceInterval}`);

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      const kline = message.k; 

      const updatedCandle = {
        time: Math.floor(kline.t / 1000) as Time,
        open: parseFloat(kline.o),
        high: parseFloat(kline.h),
        low: parseFloat(kline.l),
        close: parseFloat(kline.c),
      };

      candlestickSeries.update(updatedCandle);
      setLivePrice(parseFloat(kline.c));

      const isCandleClosed = kline.x; 
      if (!isCandleClosed) {
        const remainingTimeMs = kline.T - Date.now(); 
        if (remainingTimeMs > 0) {
          const mins = Math.floor(remainingTimeMs / 60000);
          const secs = Math.floor((remainingTimeMs % 60000) / 1000);
          setCandleCountdown(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
        }
      }
    };

    return () => {
      ws.close();
      chart.remove();
    };
  }, [activeTimeframe, currentSymbol]);

  const openMenu = async () => {
    await menuController.open('main-menu');
  };

  return (
    <IonPage>
      <IonContent className="mt5-terminal-bg" scrollY={false}>
        <div className="top-toolbar">
          <IonIcon icon={menuOutline} className="toolbar-icon" onClick={openMenu} />
          <div className="toolbar-right-icons">
            <div
              className={`timeframe-trigger ${showDropdown ? 'active-tf-trigger' : ''}`}
              onClick={() => setShowDropdown(!showDropdown)}
            >
              {activeTimeframe}
            </div>
          </div>
        </div>

        {showDropdown && (
          <div className="timeframe-dropdown">
            {timeframes.map((tf) => (
              <div
                key={tf}
                className={`dropdown-item ${activeTimeframe === tf ? 'active-tf' : ''}`}
                onClick={() => {
                  setActiveTimeframe(tf);
                  setShowDropdown(false);
                }}
              >
                {tf}
              </div>
            ))}
          </div>
        )}

        <div className="order-panel">
          <div className="trade-btn sell-btn" onClick={() => handleTrade('SELL')}>
            <div className="btn-label">SELL</div>
            <div className="btn-price">{sellPrice}</div>
          </div>

          <div className="lot-selector">
            <IonIcon 
              icon={caretDownOutline} 
              className="lot-arrow" 
              onClick={() => setLotSize(prev => Math.max(0.01, parseFloat(prev || '0') - 0.01).toFixed(2))} 
            />
            {/* 🚨 CHANGE 4: SPAN ko input mein badal diya */}
            <input 
              type="number"
              className="lot-input"
              value={lotSize}
              onChange={(e) => setLotSize(e.target.value)}
              onBlur={handleLotBlur}
            />
            <IonIcon 
              icon={caretUpOutline} 
              className="lot-arrow" 
              onClick={() => setLotSize(prev => (parseFloat(prev || '0') + 0.01).toFixed(2))} 
            />
          </div>

          <div className="trade-btn buy-btn" onClick={() => handleTrade('BUY')}>
            <div className="btn-label">BUY</div>
            <div className="btn-price">{buyPrice}</div>
          </div>
        </div>

        <div className="chart-area" onClick={() => setShowDropdown(false)}>
          <div className="watermark" style={{ pointerEvents: 'none', zIndex: 1 }}>
            <h3>{currentSymbol} <span>▼ {activeTimeframe}</span> <span style={{ color: '#00bfa5', marginLeft: '8px' }}>({candleCountdown})</span></h3>
            <p>{currentSymbol} / Spot</p>
          </div>

          <div
            ref={chartContainerRef}
            style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}
          />
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Terminal;