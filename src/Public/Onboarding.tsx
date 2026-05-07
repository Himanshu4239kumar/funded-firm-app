// src/Public/Onboarding.tsx
import React from 'react';
import man from '../../resources/man.png';
import {
  IonPage,
  IonContent,
  IonButton,
  IonIcon,
} from '@ionic/react';
import {
  flash,
  shieldCheckmarkOutline,
  trendingUp,
  arrowForward
} from 'ionicons/icons';
import './Onboarding.css';

const Onboarding: React.FC = () => {
  return (
    <IonPage>
      <IonContent className="onboarding-page" scrollY={true}>
        <div className="onboarding-container">
          
          {/* Illustration Area */}
          <div className="hero-image-container">
            {/* Note: Apna illustration image 'public/assets/' folder me rakh kar path yaha daalein */}
            <img 
              src={man}
              alt="Trading Illustration" 
              className="hero-image" 
            />
          </div>

          {/* Title & Subtitle Area */}
          <div className="text-section">
            <h1 className="title">Start Your<br/>Trading</h1>
            <p className="subtitle">
              Access professional trading challenges and<br/>
              unlock your potential with funded accounts
            </p>
          </div>

          {/* Features List Area */}
          <div className="features-list">
            <div className="feature-item">
              <IonIcon icon={flash} className="feature-icon icon-lightning" />
              <span>Fast Approval</span>
            </div>
            <div className="feature-item">
              <IonIcon icon={shieldCheckmarkOutline} className="feature-icon icon-shield" />
              <span>Secure Platform</span>
            </div>
            <div className="feature-item">
              <IonIcon icon={trendingUp} className="feature-icon icon-chart" />
              <span>Real-time Data</span>
            </div>
          </div>

          {/* Main Action Area */}
          <IonButton expand="block" className="get-started-btn" routerLink="/login">
            Get Started <IonIcon icon={arrowForward} slot="end" />
          </IonButton>

          {/* Footer Link Area */}
          <div>
            <a href="/trading-rules" className="footer-link">
              View Trading Rules
            </a>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Onboarding;
