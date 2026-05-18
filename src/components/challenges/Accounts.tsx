// src/components/challenges/Accounts.tsx
import React, { useState } from 'react';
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
    arrowBackOutline,
    briefcaseOutline,
    shieldCheckmarkOutline,
    cashOutline,
    chatbubbleEllipsesOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { chevronBackOutline } from 'ionicons/icons';

import mt5 from '../../../resources/mt5-icon.png';
import usdtb from '../../../resources/USDT-B.png';
import usdtton from '../../../resources/USDT-ton.png';
import usdttrc from '../../../resources/USDT-TRC.png';
import './Accounts.css';

// Yahan aapka diya gaya saara dynamic data save kiya gaya hai
const challengeData = {
    "1 Step": {
        5000: { price: 49, oldPrice: 79, profitTarget: "10%", maxLoss: "6%", maxDailyLoss: "3%", minDays: "3", leverage: "1:100" },
        10000: { price: 89, oldPrice: 129, profitTarget: "10%", maxLoss: "6%", maxDailyLoss: "3%", minDays: "3", leverage: "1:100" }
    },
    "2 Step": {
        5000: { price: 39, oldPrice: 49, profitTarget: "8%", maxLoss: "10%", maxDailyLoss: "5%", minDays: "3", leverage: "1:100" },
        10000: { price: 84, oldPrice: 99, profitTarget: "8%", maxLoss: "10%", maxDailyLoss: "5%", minDays: "3", leverage: "1:100" }
    }
};

type AccountTypeKey = keyof typeof challengeData;
type AccountSizeKey = 5000 | 10000;

const Accounts: React.FC = () => {
    // State for selections
    const [accountType, setAccountType] = useState<AccountTypeKey>('1 Step');
    const [accountSize, setAccountSize] = useState<AccountSizeKey>(5000);
    const history = useHistory();

    // Jo bhi selection hoga, ye variable uska data auto-fetch kar lega
    const currentDetails = challengeData[accountType][accountSize];

    // ✅ FIXED: Function ko component ke andar move kar diya gaya hai
    const handleBuyNow = () => {
        // Data save kar rahe hain
        localStorage.setItem('checkoutData', JSON.stringify({
            size: accountSize,
            type: accountType,
            price: currentDetails.price
        }));
        // Agle page par bhej rahe hain
        history.push('/billing');
    };

    return (
        <IonPage>
            {/* Top Header */}
            <IonHeader className="custom-header ion-no-border">
                <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff', '--padding-top': '20px' }}>
                    <a href='/app/home'><button className="back-icon-btn">
                        <IonIcon icon={arrowBackOutline} />
                    </button>
                    </a>
                    <IonTitle className="header-title">New Challenge</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="accounts-page" scrollY={true}>

                {/* Top Stepper */}
                <div className="stepper-container">
                    <div className="step-item active">
                        <div className="step-icon-wrapper"><IonIcon icon={briefcaseOutline} /></div>
                        <span className="step-label">1 Configure</span>
                    </div>
                    <div className="step-divider"></div>
                    <div className="step-item">
                        <div className="step-icon-wrapper"><IonIcon icon={shieldCheckmarkOutline} /></div>
                        <span className="step-label">2 Verify</span>
                    </div>
                    <div className="step-divider inactive"></div>
                    <div className="step-item">
                        <div className="step-icon-wrapper"><IonIcon icon={cashOutline} /></div>
                        <span className="step-label">3 Pay</span>
                    </div>
                </div>

                <div className="challenge-container">

                    {/* Account Type Selection */}
                    <div className="section-title">Choose your account type</div>
                    <div className="chip-row">
                        <div
                            className={`custom-chip ${accountType === '1 Step' ? 'active' : ''}`}
                            onClick={() => setAccountType('1 Step')}
                        >
                            1 Step
                        </div>
                        <div
                            className={`custom-chip ${accountType === '2 Step' ? 'active' : ''}`}
                            onClick={() => setAccountType('2 Step')}
                        >
                            2 Step
                        </div>
                    </div>

                    {/* Platform */}
                    <div className="section-title">Platform</div>
                    <div className="platform-chip">
                        <img src={mt5} alt="MT5" style={{ width: '20px', height: '20px', backgroundColor: '#fff', borderRadius: '50%' }} onError={(e) => e.currentTarget.style.display = 'none'} />
                        MetaTrader 5
                    </div>

                    {/* Account Size Selection */}
                    <div className="section-title">Choose account size</div>
                    <div className="chip-row">
                        <div
                            className={`custom-chip ${accountSize === 5000 ? 'active' : ''}`}
                            onClick={() => setAccountSize(5000)}
                        >
                            $5000
                        </div>
                        <div
                            className={`custom-chip ${accountSize === 10000 ? 'active' : ''}`}
                            onClick={() => setAccountSize(10000)}
                        >
                            $10000
                        </div>
                    </div>

                    {/* Monthly Ticked Option (Static) */}
                    <div className="option-row">
                        <div className="custom-radio"></div>
                        Monthly
                    </div>

                    {/* Price & Checkout Card (DYNAMIC DATA) */}
                    <div className="dark-card">
                        <div className="price-display">
                            <div className="price-title">
                                {accountSize / 1000}K {accountType} Student
                            </div>
                            <div>
                                <span className="old-price">${currentDetails.oldPrice}</span>
                                <span className="new-price">${currentDetails.price}</span>
                            </div>
                        </div>

                        <div className="crypto-icons">
                            <div className="crypto-circle"><img src={usdtb} alt="" /></div>
                            <div className="crypto-circle"><img src={usdtton} alt="" /></div>
                            <div className="crypto-circle"><img src={usdttrc} alt="" /></div>
                        </div>

                        <div className="action-buttons">
                            <button className="btn-outline">Add to Cart</button>
                            <button className="btn-solid" onClick={handleBuyNow}>Buy Now</button>
                        </div>
                    </div>

                    {/* Your Order Card (DYNAMIC DATA) */}
                    <div className="dark-card">
                        <div className="section-title" style={{ marginTop: 0, textAlign: 'center', fontSize: '20px' }}>Your Order</div>
                        <div className="info-row">
                            <span className="info-label">Product</span>
                            <span className="info-label">Subtotal</span>
                        </div>
                        <div className="info-row" style={{ marginTop: '10px' }}>
                            <span className="info-label">FundedFirm Challenge<br /><small style={{ color: '#8b9bb4', fontSize: '13px' }}>{accountSize / 1000}K - {accountType} Student - MetaTrader 5</small></span>
                            <span className="info-value">${currentDetails.price}.00</span>
                        </div>
                        <div className="info-row" style={{ marginTop: '15px', borderTop: '1px solid #1a222d', paddingTop: '15px' }}>
                            <span className="info-value">Total</span>
                            <span className="info-value">${currentDetails.price}.00</span>
                        </div>
                    </div>

                    {/* Challenge Info Card (DYNAMIC RULES) */}
                    <div className="dark-card">
                        <div className="section-title" style={{ marginTop: 0, textAlign: 'center', fontSize: '20px' }}>Challenge Info</div>
                        <div className="info-row">
                            <span className="info-label">Profit Target</span>
                            <span className="info-value">{currentDetails.profitTarget}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Maximum Loss</span>
                            <span className="info-value">{currentDetails.maxLoss}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Max Daily Loss</span>
                            <span className="info-value">{currentDetails.maxDailyLoss}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Min Trading Days</span>
                            <span className="info-value">{currentDetails.minDays}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Leverage</span>
                            <span className="info-value">{currentDetails.leverage}</span>
                        </div>
                    </div>

                </div>

            </IonContent>

            {/* Floating Need Help Button */}
            <div className="fab-help">
                <IonIcon icon={chatbubbleEllipsesOutline} style={{ fontSize: '18px' }} />
                Need Help?
            </div>

        </IonPage>
    );
};

export default Accounts;