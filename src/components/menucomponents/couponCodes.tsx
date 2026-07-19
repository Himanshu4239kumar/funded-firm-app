import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonIcon, useIonToast, IonSpinner } from '@ionic/react';
import {
  ticketOutline,
  copyOutline,
  checkmarkOutline,
  chevronBackOutline,
  sparklesOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import axios from 'axios';
import './CouponCodes.css'; // Tumhari banayi hui CSS file

const CouponCodes: React.FC = () => {
  const history = useHistory();
  const [presentToast] = useIonToast();

  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // 🚨 BACKEND SE ACTIVE COUPONS FETCH KARNA
  useEffect(() => {
    fetchActiveCoupons();
  }, []);

  const fetchActiveCoupons = async () => {
    try {
      const response = await axios.get('https://backend-server-snowy.vercel.app/api/coupons/active');
      setCoupons(response.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      setLoading(false);
    }
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);

    presentToast({
      message: `Code ${code} Copied Successfully!`,
      duration: 2000,
      color: 'success',
      icon: checkmarkOutline,
      position: 'top',
      cssClass: 'custom-toast'
    });

    setTimeout(() => {
      setCopiedCode(null);
    }, 2000);
  };

  return (
    <IonPage>
      <IonContent className="coupon-page-bg">

        {/* TOP HEADER */}
        <div className="header-bar">
          <IonIcon icon={chevronBackOutline} className="back-btn" onClick={() => history.goBack()} />
          <div className="header-title">My Rewards</div>
        </div>

        <div className="page-container">

          <div className="reward-title-section">
            <IonIcon icon={ticketOutline} style={{ fontSize: '48px', color: '#38bdf8' }} />
            <h2>Exclusive Offers <IonIcon icon={sparklesOutline} style={{ color: '#fbbf24' }} /></h2>
            <p>Claim your special discounts today!</p>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <IonSpinner name="crescent" color="success" />
              <p style={{ color: '#94a3b8', marginTop: '10px' }}>Loading exciting offers...</p>
            </div>
          ) : coupons.length === 0 ? (
            <div style={{ textAlign: 'center', marginTop: '40px', color: '#94a3b8' }}>
              <p>No active offers available right now.</p>
              <p>Check back later!</p>
            </div>
          ) : (
            // 🚨 MAP THROUGH ALL ACTIVE COUPONS
            coupons.map((coupon, index) => (
              <div className="coupon-card" key={index} style={{ marginBottom: '20px' }}>
                <div className="coupon-inner">
                  <div className="discount-text">{coupon.discountPercentage}% OFF</div>
                  <div className="discount-label">
                    {(() => {
                      const size = coupon.applicableForSize || coupon.applicableforSize || 0;
                      return size === 0 ? (
                        "ON ALL ACCOUNTS"
                      ) : (
                        `ON ${size / 1000}K CHALLENGE`
                      );
                    })()}
                  </div>

                  <div className="code-box-wrapper" onClick={() => handleCopy(coupon.code)}>
                    <div className="code-box">
                      <span className="the-code">{coupon.code}</span>
                      <IonIcon
                        icon={copiedCode === coupon.code ? checkmarkOutline : copyOutline}
                        className="copy-btn-icon"
                      />
                    </div>
                  </div>
                  <div style={{ marginTop: '12px', fontSize: '12px', color: '#64748b' }}>
                    Tap the code to copy
                  </div>
                </div>
              </div>
            ))
          )}

          {/* TERMS & CONDITIONS */}
          <div className="tc-section">
            <div className="tc-title">Terms & Conditions</div>
            <ul className="tc-list">
              <li>Discount applies only to the specified challenge size.</li>
              <li>Valid for one-time use per user account.</li>
              <li>Cannot be combined with any other active promotions.</li>
              <li>Paste the code on the payment checkout page.</li>
            </ul>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default CouponCodes;