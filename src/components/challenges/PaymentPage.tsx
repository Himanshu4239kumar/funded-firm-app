// src/components/challenges/PaymentPage.tsx
import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonIcon,
  IonModal,
  IonButton,
  useIonToast,
  IonInput
} from '@ionic/react';
import {
  briefcaseOutline,
  shieldCheckmarkOutline,
  cashOutline,
  chatbubbleEllipsesOutline,
  returnUpBackOutline,
  informationCircleOutline,
  copyOutline,
  cloudUploadOutline,
  arrowBackOutline,
  checkmarkCircleOutline,
  pricetagOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';

// Icons
import usdttrc from '../../../resources/USDT-TRC.png';
import usdtb from '../../../resources/USDT-B.png';
const usdterc = 'https://cryptologos.cc/logos/tether-usdt-logo.png';
const btcIcon = 'https://cryptologos.cc/logos/bitcoin-btc-logo.png';

import './PaymentPage.css';

const PaymentPage: React.FC = () => {
  const history = useHistory();
  const [presentToast] = useIonToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States
  const [orderData, setOrderData] = useState({ size: 5000, type: '1 Step', price: 49 });
  const [showModal, setShowModal] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('');
  const [paymentDetails, setPaymentDetails] = useState({ title: '', address: '' });
  const [modalStep, setModalStep] = useState(1);

  // Form States for Step 2
  const [txid, setTxid] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [userId, setUserId] = useState('');

  // 🚨 COUPON STATES (DYNAMIC)
  const [couponCode, setCouponCode] = useState('');
  const [isDiscountApplied, setIsDiscountApplied] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(0); // 🚨 Naya state Backend ke percent ke liye

  useEffect(() => {
    const savedOrder = localStorage.getItem('checkoutData');
    if (savedOrder) {
      setOrderData(JSON.parse(savedOrder));
    }
    const userDataStr = localStorage.getItem('user');
    if (userDataStr) {
      const userData = JSON.parse(userDataStr);
      setUserId(userData.id || '');
    }
  }, []);

  // 🚨 DYNAMIC DISCOUNT CALCULATION
  const discountAmount = isDiscountApplied ? (orderData.price * (discountPercent / 100)) : 0;
  const finalPrice = orderData.price - discountAmount;

  // 🚨 ASLI API CALL FOR DYNAMIC COUPON
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    try {
      const response = await axios.post('https://backend-server-snowy.vercel.app/api/coupons/verify', {
        code: couponCode,
        challengeSize: orderData.size 
      });

      if (response.data.success) {
        setDiscountPercent(response.data.discountPercentage);
        setIsDiscountApplied(true);
        presentToast({ 
          message: `Coupon Applied! ${response.data.discountPercentage}% discount added.`, 
          duration: 2000, 
          color: 'success',
          position: 'top' 
        });
      }
    } catch (error: any) {
      setIsDiscountApplied(false);
      setDiscountPercent(0);
      
      const msg = error.response?.data?.message || 'Invalid or Expired Coupon Code.';
      presentToast({ 
        message: msg, 
        duration: 2500, 
        color: 'danger',
        position: 'top' 
      });
    }
  };

  const handleRemoveCoupon = () => {
    setIsDiscountApplied(false);
    setDiscountPercent(0);
    setCouponCode('');
  };

  // --- PAYMENT METHOD SELECTION LOGIC ---
  const handlePaymentClick = (method: string) => {
    setSelectedMethod(method);
    if (method === 'USDT TRC20') {
      setPaymentDetails({ title: 'USDT TRC20', address: 'TC6ghLZdAYZ4KH8oHovjyiguRqgmTeTJUz' });
    } else if (method === 'USDT BEP20') {
      setPaymentDetails({ title: 'USDT BEP20', address: '0x6404329614d6959db3ad89340df264d3dab2eaf7' });
    } else if (method === 'USDT ERC20') {
      setPaymentDetails({ title: 'USDT ERC20', address: '0x12eA14eA58A745aEEC3aB1a7f7B0468B6C9D2263' });
    } else if (method === 'BTC') {
      setPaymentDetails({ title: 'Bitcoin (BTC)', address: 'Your_BTC_Address_Here' }); 
    } else {
      setPaymentDetails({ title: method, address: 'DummyAddress' });
    }
    setModalStep(1);
    setTxid('');
    setProofFile(null);
    setPreviewUrl(null);
    setShowModal(true);
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(paymentDetails.address);
    presentToast({ message: 'Address copied to clipboard!', duration: 2000, color: 'success', position: 'top' });
  };

  const triggerFileUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setProofFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleFinalSubmit = async () => {
    if (!txid) {
      presentToast({ message: 'Please enter TXID', duration: 2000, color: 'danger', position: 'top' });
      return;
    }
    if (!proofFile) {
      presentToast({ message: 'Please upload a proof screenshot', duration: 2000, color: 'danger', position: 'top' });
      return;
    }
    if (!userId) {
      presentToast({ message: 'Session Error. Please login again.', duration: 3000, color: 'danger', position: 'top' });
      return;
    }

    try {
      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('challengeSize', orderData.size.toString());
      formData.append('challengeType', orderData.type);
      
      // 🚨 IMPORTANT: Send FINAL PRICE to Backend, not the original price!
      formData.append('amount', finalPrice.toFixed(2));
      formData.append('method', selectedMethod);
      formData.append('txid', txid);
      formData.append('file', proofFile); 

      const response = await axios.post('https://backend-server-snowy.vercel.app/api/payments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      console.log('--- Payment Successfully Submitted ---', response.data);

      const userDataStr = localStorage.getItem('user');
      if (userDataStr) {
        let userData = JSON.parse(userDataStr);
        userData.hasPurchasedAccount = true; 
        localStorage.setItem('user', JSON.stringify(userData)); 
      }

      presentToast({ message: 'Submit successful!', duration: 1000, color: 'success', position: 'top' });
      setShowModal(false);
      window.location.href = '/app/home'; 

    } catch (error) {
      console.error('API Payment Error:', error);
      presentToast({ message: 'Failed to submit payment.', duration: 1000, color: 'danger', position: 'top' });
    }
  };

  return (
    <IonPage>

      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff', '--padding-top':'20px' }}>
          <button className="back-icon-btn" onClick={() => history.goBack()}>
            <IonIcon icon={arrowBackOutline} />
          </button>
          <IonTitle className="header-title">New Challenge</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="payment-page" scrollY={true}>
        <div className="stepper-container">
          <div className="step-item active">
            <div className="step-icon-wrapper" style={{ color: '#22c55e' }}><IonIcon icon={briefcaseOutline} /></div>
            <span className="step-label">1 Configure</span>
          </div>
          <div className="step-divider"></div>
          <div className="step-item active">
            <div className="step-icon-wrapper" style={{ color: '#22c55e' }}><IonIcon icon={shieldCheckmarkOutline} /></div>
            <span className="step-label">2 Verify</span>
          </div>
          <div className="step-divider"></div>
          <div className="step-item active">
            <div className="step-icon-wrapper" style={{ color: '#22c55e' }}><IonIcon icon={cashOutline} /></div>
            <span className="step-label">3 Pay</span>
          </div>
        </div>

        <div className="payment-container">
          {/* --- SUMMARY CARD WITH PROMO CODE --- */}
          <div className="summary-card">
            <div className="summary-header">
              <h3 className="summary-title">Challenge summary</h3>
            </div>
            
            <div className="summary-row">
              <span className="product-name">{orderData.size / 1000}K {orderData.type} Student</span>
              <span className="product-price">${orderData.price.toFixed(2)}</span>
            </div>

            {/* 🚨 NEW COUPON INPUT SECTION */}
            <div className="coupon-container">
              <input
                type="text"
                placeholder="Enter Promo Code"
                className="coupon-input"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                disabled={isDiscountApplied}
              />
              {!isDiscountApplied ? (
                <button className="coupon-btn" onClick={handleApplyCoupon} disabled={!couponCode}>
                  Apply
                </button>
              ) : (
                <button className="coupon-btn applied" onClick={handleRemoveCoupon}>
                  Remove
                </button>
              )}
            </div>

            {/* IF DISCOUNT APPLIED, SHOW EXTRA ROW DYNAMICALLY */}
            {isDiscountApplied && (
              <div className="summary-row discount-row">
                <span className="product-name"><IonIcon icon={pricetagOutline} /> Discount ({discountPercent}%)</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}

            <div className="divider-line"></div>
            
            <div className="total-row">
              <span className="total-label">Total <IonIcon icon={informationCircleOutline} className="info-icon" /></span>
              {/* 🚨 SHOW FINAL PRICE */}
              <span className="final-total">${finalPrice.toFixed(2)}</span>
            </div>
          </div>

          <div className="payment-section-header">
            <button className="back-btn" onClick={() => history.goBack()}>
              <IonIcon icon={returnUpBackOutline} />
            </button>
            <h3 className="payment-title">Choose payment method</h3>
          </div>

          {/* Payment Methods */}
          <button className="payment-method-btn" onClick={() => handlePaymentClick('USDT TRC20')}>
            <div className="method-icon"><img src={usdttrc} alt="TRC20" style={{ width: '100%', borderRadius: '50%' }} /></div>
            USDT TRC20
          </button>
          <button className="payment-method-btn" onClick={() => handlePaymentClick('USDT BEP20')}>
            <div className="method-icon"><img src={usdtb} alt="BEP20" style={{ width: '100%', borderRadius: '50%' }} /></div>
            USDT BEP20
          </button>
          <button className="payment-method-btn" onClick={() => handlePaymentClick('USDT ERC20')}>
            <div className="method-icon"><img src={usdterc} alt="ERC20" style={{ width: '100%', borderRadius: '50%' }} /></div>
            USDT ERC20
          </button>
          <button className="payment-method-btn" onClick={() => handlePaymentClick('BTC')}>
            <div className="method-icon"><img src={btcIcon} alt="BTC" style={{ width: '100%', borderRadius: '50%' }} /></div>
            BTC
          </button>
        </div>

        {/* --- FULL SCREEN MODAL --- */}
        <IonModal
          isOpen={showModal}
          onDidDismiss={() => setShowModal(false)}
          className="payment-modal"
        >
          <IonContent className="payment-page">
            <div className="modal-content-container">

              {modalStep === 1 && (
                <>
                  <div className="modal-back-header">
                    <button className="modal-back-btn" onClick={() => setShowModal(false)}>
                      <IonIcon icon={returnUpBackOutline} />
                    </button>
                    Payment Details
                  </div>

                  <div className="payment-details-card">
                    <div className="crypto-subtitle">CRYPTO</div>
                    <div className="crypto-title">{paymentDetails.title}</div>
                    
                    {/* 🚨 SHOWING DISCOUNTED PAYABLE AMOUNT IN INSTRUCTIONS */}
                    <div className="address-label" style={{ color: '#22c55e', fontSize: '16px', marginBottom: '10px' }}>
                      Amount to Pay: <strong>${finalPrice.toFixed(2)}</strong>
                    </div>

                    <div className="address-label">Deposit Address:</div>
                    <div className="address-box">
                      {paymentDetails.address}
                      <IonIcon icon={copyOutline} className="copy-icon" onClick={copyAddress} />
                    </div>

                    <div className="qr-container">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${paymentDetails.address}`}
                        alt="QR Code"
                        className="qr-image"
                      />
                    </div>

                    <div className="procedure-title">Procedure:</div>
                    <div className="procedure-list">
                      <div className="procedure-item">
                        1 - Complete the transfer of <strong>${finalPrice.toFixed(2)}</strong> to the {paymentDetails.title} deposit address.
                      </div>
                      <div className="procedure-item">
                        2 - Once confirmed, enter TXID and upload proof. - <span className="green-text">Proceed</span>
                      </div>
                      <div className="procedure-item">
                        3 - We will verify your transaction and automatically approve your Deposit.
                      </div>
                    </div>

                    <div className="info-box">
                      <IonIcon icon={informationCircleOutline} className="info-box-icon" />
                      Point your smartphone's camera at the QR code provided by the deposit service.
                    </div>

                    <IonButton
                      expand="block"
                      className="continue-btn"
                      onClick={() => setModalStep(2)}
                    >
                      Continue
                    </IonButton>
                  </div>
                </>
              )}

              {modalStep === 2 && (
                <>
                  <div className="modal-back-header">
                    <button className="modal-back-btn" onClick={() => setModalStep(1)}>
                      <IonIcon icon={returnUpBackOutline} />
                    </button>
                    Fill your payment details
                  </div>

                  <div className="form-group">
                    <label className="form-label">Payable Amount</label>
                    <IonInput
                      className="custom-input"
                      type="text"
                      // 🚨 AUTO FILL FINAL DISCOUNTED PRICE HERE
                      value={`$${finalPrice.toFixed(2)}`}
                      readonly={true}
                      style={{ color: '#22c55e', fontWeight: 'bold' }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">TXID</label>
                    <IonInput
                      className="custom-input"
                      type="text"
                      placeholder="Enter TXID"
                      value={txid}
                      onIonInput={(e) => setTxid(e.detail.value!)}
                    />
                  </div>

                  <input
                    type="file"
                    accept="image/png, image/jpeg"
                    style={{ display: 'none' }}
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />

                  <div className={`upload-box ${!proofFile ? 'empty' : ''}`} onClick={triggerFileUpload}>
                    {proofFile && previewUrl ? (
                      <>
                        <img src={previewUrl} alt="Screenshot Preview" className="preview-image" />
                        <div className="file-meta-container">
                          <div className="file-name">{proofFile.name}</div>
                          <div className="file-size">{(proofFile.size / 1024 / 1024).toFixed(2)} MB</div>
                        </div>
                        <IonIcon icon={checkmarkCircleOutline} className="success-check-icon" />
                      </>
                    ) : (
                      <>
                        <IonIcon icon={cloudUploadOutline} className="upload-icon" />
                        <div className="upload-text-default">
                          Drag and drop your screenshot(s)<br />
                          or <a>Browse</a><br />
                          <small style={{ color: '#64748b' }}>JPEG, PNG · Max 1 file(s) · 5 MB per file</small>
                        </div>
                      </>
                    )}
                  </div>

                  <IonButton
                    expand="block"
                    className="continue-btn"
                    onClick={handleFinalSubmit}
                  >
                    Submit
                  </IonButton>
                </>
              )}

            </div>
          </IonContent>
        </IonModal>

      </IonContent>

      <div className="fab-help">
        <IonIcon icon={chatbubbleEllipsesOutline} style={{ fontSize: '18px' }} />
        Need Help?
      </div>
    </IonPage>
  );
};

export default PaymentPage;