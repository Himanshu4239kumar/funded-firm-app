// src/components/challenges/PaymentPage.tsx
import React, { useEffect, useState } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonIcon
} from '@ionic/react';
import { 
  briefcaseOutline, 
  shieldCheckmarkOutline, 
  cashOutline,
  chatbubbleEllipsesOutline,
  returnUpBackOutline,
  informationCircleOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';

// Import images (ensure these paths match your project structure)
import usdttrc from '../../../resources/USDT-TRC.png';
import usdtb from '../../../resources/USDT-B.png';
// Using placeholders for ETH, BTC, UPI if you don't have them in resources yet
// You can replace these with your actual local paths later
const usdterc = 'https://cryptologos.cc/logos/tether-usdt-logo.png'; 
const btcIcon = 'https://cryptologos.cc/logos/bitcoin-btc-logo.png';
const upiIcon = 'https://cdn.iconscout.com/icon/free/png-256/upi-2085056-1747946.png';

import './PaymentPage.css';

const PaymentPage: React.FC = () => {
  const history = useHistory();
  
  // State to hold dynamic data from Step 1
  const [orderData, setOrderData] = useState({
    size: 5000,
    type: '1 Step',
    price: 49
  });

  // Load data from LocalStorage when page opens
  useEffect(() => {
    const savedOrder = localStorage.getItem('checkoutData');
    if (savedOrder) {
      setOrderData(JSON.parse(savedOrder));
    }
  }, []);

  const handlePaymentClick = (method: string) => {
    console.log(`Proceeding to pay $${orderData.price} via ${method}`);
    // Yahan payment gateway ka logic aayega
  };

  return (
    <IonPage>
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/billing" />
          </IonButtons>
          <IonTitle className="header-title">New Challenge</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="payment-page" scrollY={true}>
        
        {/* Top Stepper (3 Pay is Active) */}
        <div className="stepper-container">
          <div className="step-item active">
            <div className="step-icon-wrapper" style={{color: '#22c55e'}}><IonIcon icon={briefcaseOutline} /></div>
            <span className="step-label">1 Configure</span>
          </div>
          <div className="step-divider"></div>
          <div className="step-item active">
            <div className="step-icon-wrapper" style={{color: '#22c55e'}}><IonIcon icon={shieldCheckmarkOutline} /></div>
            <span className="step-label">2 Verify</span>
          </div>
          <div className="step-divider"></div>
          <div className="step-item active">
            <div className="step-icon-wrapper" style={{color: '#22c55e'}}><IonIcon icon={cashOutline} /></div>
            <span className="step-label">3 Pay</span>
          </div>
        </div>

        <div className="payment-container">
          
          {/* Summary Card with Dynamic Data */}
          <div className="summary-card">
            <div className="summary-header">
              <h3 className="summary-title">Challenge summary</h3>
              <p className="coupon-text">Have A Coupon Code?</p>
            </div>

            <div className="summary-row">
              <span className="product-name">{orderData.size / 1000}K {orderData.type} Student</span>
              <span className="product-price">${orderData.price}.00</span>
            </div>

            <div className="divider-line"></div>

            <div className="total-row">
              <span className="total-label">Total <IonIcon icon={informationCircleOutline} className="info-icon"/></span>
              <span className="total-amount">${orderData.price}.00</span>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="payment-section-header">
            <button className="back-btn" onClick={() => history.goBack()}>
              <IonIcon icon={returnUpBackOutline} />
            </button>
            <h3 className="payment-title">Choose payment method</h3>
          </div>

          <button className="payment-method-btn" onClick={() => handlePaymentClick('USDT TRC20')}>
            <div className="method-icon"><img src={usdttrc} alt="TRC20" style={{width:'100%', borderRadius:'50%'}}/></div>
            USDT TRC20
          </button>

          <button className="payment-method-btn" onClick={() => handlePaymentClick('USDT BEP20')}>
            <div className="method-icon"><img src={usdtb} alt="BEP20" style={{width:'100%', borderRadius:'50%'}}/></div>
            USDT BEP20
          </button>

          <button className="payment-method-btn" onClick={() => handlePaymentClick('USDT ERC20')}>
            <div className="method-icon"><img src={usdterc} alt="ERC20" style={{width:'100%', borderRadius:'50%'}}/></div>
            USDT ERC20
          </button>

          <button className="payment-method-btn" onClick={() => handlePaymentClick('BTC')}>
            <div className="method-icon"><img src={btcIcon} alt="BTC" style={{width:'100%', borderRadius:'50%'}}/></div>
            BTC
          </button>

        </div>

      </IonContent>

      {/* Floating Need Help Button */}
      <div className="fab-help">
        <IonIcon icon={chatbubbleEllipsesOutline} style={{fontSize: '18px'}} />
        Need Help?
      </div>
    </IonPage>
  );
};

export default PaymentPage;