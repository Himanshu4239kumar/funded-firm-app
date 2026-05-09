// src/components/challenges/PaymentPage.tsx
import React, { useEffect, useState, useRef } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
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
  cloudUploadOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';

import usdttrc from '../../../resources/USDT-TRC.png';
import usdtb from '../../../resources/USDT-B.png';
import TronQR from '../../../resources/TronQR.png';
const usdterc = 'https://cryptologos.cc/logos/tether-usdt-logo.png'; 
const btcIcon = 'https://cryptologos.cc/logos/bitcoin-btc-logo.png';

import './PaymentPage.css';

const PaymentPage: React.FC = () => {
  const history = useHistory();
  const [presentToast] = useIonToast();
  
  // Ref for hidden file input
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States
  const [orderData, setOrderData] = useState({ size: 5000, type: '1 Step', price: 49 });
  const [showModal, setShowModal] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('');
  const [paymentDetails, setPaymentDetails] = useState({ title: '', address: '', qrData: '' });
  
  // NEW: State for Modal Step (1 = QR Code, 2 = TXID Form)
  const [modalStep, setModalStep] = useState(1);
  
  // NEW: Form States for Step 2
  const [txid, setTxid] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);

  useEffect(() => {
    const savedOrder = localStorage.getItem('checkoutData');
    if (savedOrder) {
      setOrderData(JSON.parse(savedOrder));
    }
  }, []);

  const handlePaymentClick = (method: string) => {
    setSelectedMethod(method);
    
    if (method === 'USDT TRC20') {
      setPaymentDetails({ title: 'USDT TRC20', address: 'TC6ghLZdAYZ4KH8oHovjyiguRqgmTeTJUz', qrData: 'TC6ghLZdAYZ4KH8oHovjyiguRqgmTeTJUz' });
    }else {
      setPaymentDetails({ title: method, address: 'DummyAddressFor' + method.replace(/\s/g, ''), qrData: 'DummyAddress' });
    }
    
    setModalStep(1); // Ensure it opens on Step 1
    setTxid('');     // Clear previous inputs
    setProofFile(null);
    setShowModal(true); 
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(paymentDetails.address);
    presentToast({ message: 'Address copied to clipboard!', duration: 2000, color: 'success', position: 'top' });
  };

  // Trigger hidden file input click
  const triggerFileUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setProofFile(e.target.files[0]);
    }
  };

  // FINAL SUBMIT (Step 2)
  const handleFinalSubmit = () => {
    if (!txid) {
      presentToast({ message: 'Please enter TXID', duration: 2000, color: 'danger', position: 'top' });
      return;
    }
    if (!proofFile) {
      presentToast({ message: 'Please upload a proof screenshot', duration: 2000, color: 'danger', position: 'top' });
      return;
    }

    // Console mein data print
    console.log('--- Payment Proof Submitted ---');
    console.log(JSON.stringify({
      amount: orderData.price,
      method: selectedMethod,
      txid: txid,
      fileName: proofFile.name,
      fileSize: `${(proofFile.size / 1024).toFixed(2)} KB`
    }, null, 2));

    // Success Message Top Par
    presentToast({ 
      message: 'Submit successful!', 
      duration: 3000, 
      color: 'success', 
      position: 'top' 
    });

    // Close modal & reset
    setShowModal(false);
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
        
        {/* Top Stepper */}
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
          {/* Summary Card */}
          <div className="summary-card">
            <div className="summary-header">
              <h3 className="summary-title">Challenge summary</h3>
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

        {/* --- FULL SCREEN MODAL --- */}
        <IonModal 
          isOpen={showModal} 
          onDidDismiss={() => setShowModal(false)}
          className="payment-modal"
        >
          <IonContent className="payment-page">
            <div className="modal-content-container">
              
              {/* === STEP 1: QR CODE & INSTRUCTIONS === */}
              {modalStep === 1 && (
                <>
                  <div className="modal-back-header">
                    <button className="modal-back-btn" onClick={() => setShowModal(false)}>
                      <IonIcon icon={returnUpBackOutline} />
                    </button>
                    Payment Details
                  </div>

                  <div className="payment-details-card">
                    <div className="crypto-subtitle">
                      {selectedMethod.includes('USDT') ? 'USDT' : selectedMethod.includes('UPI') ? 'UPI' : 'CRYPTO'}
                    </div>
                    <div className="crypto-title">{paymentDetails.title}</div>
                    
                    <div className="address-label">Deposit {selectedMethod.includes('UPI') ? 'UPI ID' : 'Address'}:</div>
                    <div className="address-box">
                      {paymentDetails.address}
                      <IonIcon icon={copyOutline} className="copy-icon" onClick={copyAddress} />
                    </div>

                    <div className="qr-container">
                      <img 
                        src={TronQR} 
                        alt="QR Code" 
                        className="qr-image" 
                      />
                    </div>

                    <div className="procedure-title">Procedure:</div>
                    <div className="procedure-list">
                      <div className="procedure-item">
                        1 - Complete the transfer to the {paymentDetails.title} deposit address.
                      </div>
                      <div className="procedure-item">
                        2 - Once you get the confirmation, then enter the amount transferred along with the Proof of Transfer. - <span className="green-text">Proceed</span>
                      </div>
                      <div className="procedure-item">
                        3 - We will verify your transaction and automatically approve your Deposit.
                      </div>
                    </div>

                    <div className="info-box">
                      <IonIcon icon={informationCircleOutline} className="info-box-icon" />
                      Point your smartphone's camera at the QR code provided by the deposit service. Ensure the QR code is within the frame and clearly visible.
                    </div>

                    <IonButton 
                      expand="block" 
                      className="continue-btn"
                      onClick={() => setModalStep(2)} // STEP 2 par le jayega
                    >
                      Continue
                    </IonButton>
                  </div>
                </>
              )}

              {/* === STEP 2: FILL TXID & UPLOAD PROOF === */}
              {modalStep === 2 && (
                <>
                  <div className="modal-back-header">
                    <button className="modal-back-btn" onClick={() => setModalStep(1)}>
                      <IonIcon icon={returnUpBackOutline} />
                    </button>
                    Fill your payment details
                  </div>

                  <div className="form-group">
                    <label className="form-label">Amount</label>
                    <IonInput
                      className="custom-input"
                      type="text"
                      value={orderData.price.toFixed(2)}
                      readonly={true} // Amount fixed rahega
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

                  {/* Hidden File Input */}
                  <input 
                    type="file" 
                    accept="image/png, image/jpeg" 
                    style={{ display: 'none' }} 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />

                  {/* Custom Upload Box */}
                  <div className="upload-box" onClick={triggerFileUpload}>
                    <IonIcon icon={cloudUploadOutline} className="upload-icon" />
                    <div className="upload-text">
                      Drag and drop your screenshot(s)<br/>
                      or <a>Browse</a><br/>
                      <small style={{color: '#64748b'}}>JPEG, PNG · Max 1 file(s) · 5 MB per file</small>
                    </div>
                    {proofFile && (
                      <div className="file-name-text">Selected: {proofFile.name}</div>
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
        <IonIcon icon={chatbubbleEllipsesOutline} style={{fontSize: '18px'}} />
        Need Help?
      </div>
    </IonPage>
  );
};

export default PaymentPage;