import React from 'react';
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
  documentTextOutline, 
  shieldCheckmarkOutline, 
  globeOutline, 
  cashOutline, 
  alertCircleOutline,
  businessOutline
} from 'ionicons/icons';
import './TermsAndConditions.css';

const TermsAndConditions: React.FC = () => {
  return (
    <IonPage>
      {/* 🚨 PREMIUM HEADER */}
      <IonHeader className="ion-no-border">
        <IonToolbar className="terms-toolbar">
          <IonButtons slot="start">
            <IonBackButton icon={arrowBackOutline} text="" defaultHref="/app/menu" />
          </IonButtons>
          <IonTitle>Terms & Conditions</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="terms-page-bg" scrollY={true}>
        
        {/* 🌟 AMBIENT BACKGROUND LIGHT BLOBS */}
        <div className="bg-glow-blob blob-1"></div>
        <div className="bg-glow-blob blob-2"></div>

        <div className="terms-wrapper">
          
          <div className="terms-glass-card">
            
            {/* Header Section */}
            <div className="terms-header">
              <span className="brand-badge">LEGAL AGREEMENT</span>
              <h2>Welcome to SharkFunded</h2>
              <p>Please read these terms carefully before using our services.</p>
            </div>

            <div className="terms-body">
              <div className="intro-box">
                <p>
                  These Terms and Conditions (“Agreement”) govern your use of the services (“Services”) provided by SharkFunded (“Company,” “we,” “us,” or “our”). By accessing or using our Services, you (“you” or “Trader”) agree to be bound by this Agreement. If you do not agree to these terms, please do not use the Services.
                </p>
              </div>

              {/* 🚨 SECTION 1 */}
              <div className="terms-section">
                <div className="section-header">
                  <div className="icon-box"><IonIcon icon={documentTextOutline} /></div>
                  <h3>1. Modification of Agreement</h3>
                </div>
                <p>SharkFunded reserves the right to modify, amend, or terminate this Agreement at any time, at its sole discretion. Your continued use of the Services following any changes will constitute your acceptance of the revised Agreement.</p>
              </div>

              {/* 🚨 SECTION 2 */}
              <div className="terms-section">
                <div className="section-header">
                  <div className="icon-box"><IonIcon icon={shieldCheckmarkOutline} /></div>
                  <h3>2. Trader Representations</h3>
                </div>
                <p>By using the Services, you affirm that you are at least eighteen (18) years old and have the capacity to enter into this Agreement. You represent that your use of the Services complies with all applicable laws and that you are not restricted from entering into this Agreement by any other agreements.</p>
              </div>

              {/* 🚨 SECTION 3 */}
              <div className="terms-section">
                <div className="section-header">
                  <div className="icon-box"><IonIcon icon={businessOutline} /></div>
                  <h3>3. Limited License</h3>
                </div>
                <p>The Company grants you a limited, non-exclusive, non-transferable, non-sublicensable, revocable, and royalty-free license to access and use the Services solely for their intended purposes.</p>
                <ul>
                  <li>You may not engage in any activities such as scraping, hacking, reverse engineering, or using the Services in any way that is unauthorized or unlawful.</li>
                  <li>All rights not expressly granted to you under this Agreement are reserved by the Company.</li>
                </ul>
              </div>

              {/* 🚨 SECTION 4 */}
              <div className="terms-section">
                <div className="section-header">
                  <div className="icon-box"><IonIcon icon={globeOutline} /></div>
                  <h3>4. Prohibited Countries</h3>
                </div>
                <p>Individuals residing or having citizenship in the following countries are prohibited from registering as a Trader:</p>
                <div className="country-tags">
                  <span className="tag">USA</span>
                  <span className="tag">North Korea</span>
                  <span className="tag">Pakistan</span>
                </div>
              </div>

              {/* 🚨 SECTION 5 */}
              <div className="terms-section">
                <div className="section-header">
                  <div className="icon-box"><IonIcon icon={cashOutline} /></div>
                  <h3>5. Purchases and Refunds</h3>
                </div>
                <p>The Company offers products and services that may incur a monetary cost. Prices are subject to change without notice. By making a purchase, you agree that the Company is not responsible for any claims related to those purchases.</p>
                <ul>
                  <li>Once you begin trading your evaluation, you are not eligible for a refund.</li>
                  <li>If you wish to receive a refund before taking any trades on your account, simply contact us, and we will process a refund.</li>
                  <li>However, refunds are not eligible after the earlier of (a) 14 days from the date of initial purchase or (b) the date the Trader first executed a trade on the account.</li>
                </ul>
              </div>

              {/* 🚨 SECTION 6 */}
              <div className="terms-section">
                <div className="section-header">
                  <div className="icon-box"><IonIcon icon={alertCircleOutline} /></div>
                  <h3>6. Disclaimer of Warranties & Liability</h3>
                </div>
                <p>The Services and Company website are provided "as-is" without any warranties. The Company is not liable for any claims, damages, or losses resulting from your use of the Services or any information on the website. Your use of the Services is at your own risk.</p>
              </div>

              {/* 🚨 SECTION 7 */}
              <div className="terms-section">
                <div className="section-header">
                  <div className="icon-box"><IonIcon icon={documentTextOutline} /></div>
                  <h3>7. Arbitration & Governing Law</h3>
                </div>
                <p>Any disputes arising from this Agreement will be settled by arbitration under the rules of the American Arbitration Association (AAA) in Quebec. Both parties agree to submit to the jurisdiction of Quebec.</p>
              </div>

            </div>
          </div>
          
        </div>
      </IonContent>
    </IonPage>
  );
};

export default TermsAndConditions;