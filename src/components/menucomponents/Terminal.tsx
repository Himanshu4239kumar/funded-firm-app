import React, { useEffect, useState, useRef } from 'react';
import { IonPage, IonContent, IonIcon } from '@ionic/react';
import { menuController } from '@ionic/core/components';
import { createChart, ColorType, ISeriesApi, LineStyle } from 'lightweight-charts';
import axios from 'axios'; // 👈 YAHAN AXIOS IMPORT KIYA HAI
import {
  barChartOutline,
  swapVerticalOutline,
  timeOutline,
  listOutline,
  caretUpOutline,
  caretDownOutline,
  menuOutline
} from 'ionicons/icons';
import './Terminal.css';

// 🚨 TIMEFRAME MAPPING (Seconds mein) 🚨
const TIMEFRAMES_SECONDS: { [key: string]: number } = {
  'M1': 60,
  'M5': 300,
  'M15': 900,
  'M30': 1800,
  'H1': 3600,
  'H4': 14400,
  'D1': 86400,
  'W1': 604800,
  'MN': 2592000
};

const Terminal: React.FC = () => {
  const [livePrice, setLivePrice] = useState<number>(4533.33);
  const [lotSize, setLotSize] = useState<number>(0.08);
  const [activeTimeframe, setActiveTimeframe] = useState<string>('M15');
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  
  // Naya State: Candle close hone ka countdown
  const [candleCountdown, setCandleCountdown] = useState<string>('00:00');

  const timeframes = Object.keys(TIMEFRAMES_SECONDS);
  const chartContainerRef = useRef<HTMLDivElement>(null);

  // 🚨 ASLI MT5 LOGIC: Timeframe change hone par chart reload hoga 🚨
  useEffect(() => {
    if (!chartContainerRef.current) return;

    // 1. Chart Banaiye (MT5 Dark Theme with Dashed Lines)
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#000000' }, 
        textColor: '#D9D9D9',
      },
      grid: {
        vertLines: { color: '#2b2b2b', style: LineStyle.Dashed }, 
        horzLines: { color: '#2b2b2b', style: LineStyle.Dashed },
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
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

    const intervalSeconds = TIMEFRAMES_SECONDS[activeTimeframe];
    
    // 2. Purani Candles Generate Karo
    const initialData: any[] = [];
    const now = Math.floor(Date.now() / 1000);
    let currentCandleStartTime = Math.floor(now / intervalSeconds) * intervalSeconds;
    let historyStartTime = currentCandleStartTime - (100 * intervalSeconds); 
    let currentCandlePrice = 4500.00;

    for (let i = 0; i < 100; i++) {
      const open = currentCandlePrice;
      const high = open + Math.random() * 5;
      const low = open - Math.random() * 5;
      const close = low + Math.random() * (high - low);
      
      initialData.push({
        time: historyStartTime + (i * intervalSeconds),
        open, high, low, close,
      });
      currentCandlePrice = close;
    }
    candlestickSeries.setData(initialData);

    let lastCandle: any = initialData[initialData.length - 1];
    setLivePrice(lastCandle.close);

    // 3. API se Live Price mangwane ka function
    const fetchLivePrice = async () => {
      try {
        const response = await axios.get('https://backend-server-snowy.vercel.app/api/price/live');
        
        if (response.data && response.data.success) {
          const newPrice = response.data.price;
          
          setLivePrice(newPrice); 
          
          const currentRealTime = Math.floor(Date.now() / 1000);
          const activeCandleStartTime = Math.floor(currentRealTime / intervalSeconds) * intervalSeconds;

          // Timer Update
          const remainingSeconds = intervalSeconds - (currentRealTime % intervalSeconds);
          const mins = Math.floor(remainingSeconds / 60);
          const secs = remainingSeconds % 60;
          setCandleCountdown(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);

          // Chart Update Logic
          if (activeCandleStartTime > lastCandle.time) {
            lastCandle = {
              time: activeCandleStartTime,
              open: lastCandle.close,
              high: Math.max(lastCandle.close, newPrice),
              low: Math.min(lastCandle.close, newPrice),
              close: newPrice,
            };
          } else {
            lastCandle = {
              ...lastCandle,
              close: newPrice,
              high: Math.max(lastCandle.high, newPrice),
              low: Math.min(lastCandle.low, newPrice),
            };
          }
          candlestickSeries.update(lastCandle);
        }
      } catch (error) {
        console.error("Live Price Fetch Error:", error);
      }
    };

    // Har 1.5 seconds mein API call karo
    const tickInterval = setInterval(fetchLivePrice, 1500); 

    const handleResize = () => {
      chart.applyOptions({
        width: chartContainerRef.current?.clientWidth,
        height: chartContainerRef.current?.clientHeight,
      });
    };
    window.addEventListener('resize', handleResize);

    // Cleanup function (Yahan error theek kar diya hai)
    return () => {
      clearInterval(tickInterval);
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [activeTimeframe]); // 👈 DEPENDENCY ARRAY (Iske cut hone se error tha)

  const sellPrice = livePrice.toFixed(2);
  const buyPrice = (livePrice + 0.17).toFixed(2);

  const openMenu = async () => {
    await menuController.open('main-menu');
  };

  return (
    <IonPage>
      <IonContent className="mt5-terminal-bg" scrollY={false}>
        
        {/* TOP TOOLBAR */}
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

        {/* TIMEFRAME DROPDOWN */}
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

        {/* ORDER BAR - SELL, LOT, BUY */}
        <div className="order-panel">
          <div className="trade-btn sell-btn">
            <div className="btn-label">SELL</div>
            <div className="btn-price">{sellPrice}</div>
          </div>
          <div className="lot-selector">
            <IonIcon icon={caretDownOutline} className="lot-arrow" onClick={() => setLotSize(prev => Math.max(0.01, parseFloat((prev - 0.01).toFixed(2))))} />
            <span className="lot-value">{lotSize.toFixed(2)}</span>
            <IonIcon icon={caretUpOutline} className="lot-arrow" onClick={() => setLotSize(prev => parseFloat((prev + 0.01).toFixed(2)))} />
          </div>
          <div className="trade-btn buy-btn">
            <div className="btn-label">BUY</div>
            <div className="btn-price">{buyPrice}</div>
          </div>
        </div>

        {/* CHART AREA */}
        <div className="chart-area" onClick={() => setShowDropdown(false)}>
          <div className="watermark" style={{ pointerEvents: 'none', zIndex: 1 }}>
            {/* 🚨 YAHAN TIMER DIKHEGA 🚨 */}
            <h3>XAUUSD <span>▼ {activeTimeframe}</span> <span style={{ color: '#00bfa5', marginLeft: '8px' }}>({candleCountdown})</span></h3>
            <p>Gold vs US Dollar / Spot</p>
          </div>
          
          <div 
            ref={chartContainerRef} 
            style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }} 
          />
        </div>

        {/* BOTTOM TABS */}
        <div className="mt5-bottom-tabs">
          <div className="tab-item"><IonIcon icon={swapVerticalOutline} /><span>Quotes</span></div>
          <div className="tab-item active-tab"><IonIcon icon={barChartOutline} /><span>Charts</span></div>
          <div className="tab-item"><IonIcon icon={timeOutline} /><span>Trade</span></div>
          <div className="tab-item"><IonIcon icon={listOutline} /><span>History</span></div>
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Terminal;