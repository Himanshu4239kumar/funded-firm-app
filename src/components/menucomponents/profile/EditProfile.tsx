import React, { useState } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonInput,
  IonIcon,
  IonSpinner
} from '@ionic/react';
import { 
  arrowBackOutline, 
  cameraOutline, 
  personOutline, 
  mailOutline, 
  callOutline, 
  globeOutline, 
  locationOutline, 
  lockClosedOutline,
  checkmarkCircleOutline,
  mapOutline
} from 'ionicons/icons';
import './EditProfile.css';

const EditProfile: React.FC = () => {
  // Dummy Initial Data
  const [formData, setFormData] = useState({
    fullName: 'Himanshu Kumar',
    email: 'hk2509090@gmail.com',
    phone: '+91 8860154155',
    country: 'IN',
    pincode: '123456',
    address: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Fake API Delay
    setTimeout(() => {
      setIsSubmitting(false);
      // Yahan success toast dikha sakte ho
    }, 1500);
  };

  return (
    <IonPage>
      {/* 🚨 PREMIUM HEADER */}
      <IonHeader className="ion-no-border">
        <IonToolbar className="profile-toolbar">
          <IonButtons slot="start">
            <IonBackButton icon={arrowBackOutline} text="" defaultHref="/app/menu" />
          </IonButtons>
          <IonTitle>Personal Information</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="profile-page-bg" scrollY={true}>
        
        {/* 🌟 AMBIENT BACKGROUND LIGHT BLOBS */}
        <div className="bg-glow-blob blob-1"></div>
        <div className="bg-glow-blob blob-2"></div>

        <div className="profile-wrapper">
          
          <div className="profile-glass-card">
            
            {/* 📸 PROFILE PHOTO SECTION */}
            <div className="profile-photo-section">
              <div className="avatar-wrapper">
                {/* Yahan user ki actual image aayegi, abhi default UI Avatar lagaya hai */}
                <img 
                  src={`https://ui-avatars.com/api/?name=${formData.fullName.replace(' ', '+')}&background=00f38d&color=000&size=120`} 
                  alt="Profile" 
                  className="profile-img" 
                />
                <button className="upload-btn" title="Change Photo">
                  <IonIcon icon={cameraOutline} />
                </button>
              </div>
              <div className="avatar-text">
                <h3>{formData.fullName}</h3>
                <p>Profile Photo • Supports JPG, PNG</p>
              </div>
            </div>

            <hr className="custom-divider" />

            {/* 📝 EDIT FORM SECTION */}
            <form onSubmit={handleSave} className="profile-form">
              
              <div className="form-grid">
                
                {/* Full Name (KYC Verified) */}
                <div className="input-group">
                  <label className="input-label">
                    FULL NAME 
                    <span className="kyc-badge">
                      <IonIcon icon={checkmarkCircleOutline} /> KYC VERIFIED
                    </span>
                  </label>
                  <IonInput
                    className="custom-input verified-input"
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onIonInput={handleChange}
                  >
                    <IonIcon slot="start" icon={personOutline} className="input-icon" />
                  </IonInput>
                </div>

                {/* Email (Locked) */}
                <div className="input-group">
                  <label className="input-label">EMAIL ADDRESS</label>
                  <IonInput
                    className="custom-input locked-input"
                    type="email"
                    name="email"
                    value={formData.email}
                    readonly={true} // Email edit nahi kar sakte
                  >
                    <IonIcon slot="start" icon={mailOutline} className="input-icon" />
                    <div slot="end" className="locked-badge">
                      Locked <IonIcon icon={lockClosedOutline} />
                    </div>
                  </IonInput>
                </div>

                {/* Phone Number */}
                <div className="input-group">
                  <label className="input-label">PHONE NUMBER</label>
                  <IonInput
                    className="custom-input"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onIonInput={handleChange}
                  >
                    <IonIcon slot="start" icon={callOutline} className="input-icon" />
                  </IonInput>
                </div>

                {/* Country */}
                <div className="input-group">
                  <label className="input-label">COUNTRY</label>
                  <IonInput
                    className="custom-input"
                    type="text"
                    name="country"
                    value={formData.country}
                    onIonInput={handleChange}
                  >
                    <IonIcon slot="start" icon={globeOutline} className="input-icon" />
                  </IonInput>
                </div>

                {/* Pincode */}
                <div className="input-group">
                  <label className="input-label">PINCODE / ZIP CODE</label>
                  <IonInput
                    className="custom-input"
                    type="text"
                    name="pincode"
                    placeholder="e.g. 123456"
                    value={formData.pincode}
                    onIonInput={handleChange}
                  >
                    <span slot="start" className="hash-icon">#</span>
                  </IonInput>
                </div>

              </div> {/* End of Grid */}

              {/* Address (Full Width) */}
              <div className="input-group full-width">
                <label className="input-label">FULL ADDRESS</label>
                <IonInput
                  className="custom-input"
                  type="text"
                  name="address"
                  placeholder="Enter your full address"
                  value={formData.address}
                  onIonInput={handleChange}
                >
                  <IonIcon slot="start" icon={locationOutline} className="input-icon" />
                </IonInput>
              </div>

              {/* Submit Button */}
              <div className="form-actions">
                <button type="submit" className="btn-save-profile" disabled={isSubmitting}>
                  {isSubmitting ? <IonSpinner name="crescent" color="dark" /> : 'Save Changes'}
                </button>
              </div>

            </form>

          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default EditProfile;