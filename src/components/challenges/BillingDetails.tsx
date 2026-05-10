// src/components/challenges/BillingDetails.tsx
import React, { useEffect, useState } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonIcon,
  IonInput,
  IonButton,
  IonSelect,
  IonSelectOption,
  IonModal,
  IonCheckbox,
  useIonToast // <-- Error/Success dikhane ke liye import kiya
} from '@ionic/react';
import { 
  briefcaseOutline, 
  shieldCheckmarkOutline, 
  cashOutline,
  chatbubbleEllipsesOutline,
  returnUpBackOutline,
  closeOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios'; // <-- API call ke liye Axios import kiya
import './BillingDetails.css';

const COUNTRIES_LIST = [
  "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria", "Bahamas", "Bangladesh", "Belgium", "Brazil", "Canada", "China", "Colombia", "Denmark", "Egypt", "Finland", "France", "Germany", "Greece", "India", "Indonesia", "Ireland", "Israel", "Italy", "Japan", "Malaysia", "Mexico", "Nepal", "Netherlands", "New Zealand", "Norway", "Pakistan", "Philippines", "Poland", "Portugal", "Qatar", "Russia", "Saudi Arabia", "Singapore", "South Africa", "South Korea", "Spain", "Sri Lanka", "Sweden", "Switzerland", "Thailand", "Turkey", "United Arab Emirates", "United Kingdom", "United States", "Vietnam"
];

const BillingDetails: React.FC = () => {
  const history = useHistory();
  const [presentToast] = useIonToast(); // Toast initialize kiya
  const [initialData, setInitialData] = useState({ firstName: '', lastName: '', userId: '' });
  
  // Modal aur agreements ke states
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<any>(null);
  const [agreements, setAgreements] = useState({
    rule1: false,
    rule2: false,
    rule3: false
  });

  // LocalStorage se User data aur ID nikalna
  useEffect(() => {
    const userDataStr = localStorage.getItem('user');
    if (userDataStr) {
      const userData = JSON.parse(userDataStr);
      setInitialData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        userId: userData.id || '' // User ID save kar li
      });
    }
  }, []);

  const validationSchema = Yup.object({
    title: Yup.string().required('Title is required'),
    firstName: Yup.string().required('First name is required'),
    lastName: Yup.string().required('Last name is required'),
    street: Yup.string().required('Street is required'),
    city: Yup.string()
      .matches(/^[A-Za-z\s]+$/, 'City must contain only alphabets')
      .required('City is required'),
    postalCode: Yup.string()
      .matches(/^[0-9]+$/, 'Postal code must contain only numbers')
      .min(4, 'Postal code is too short')
      .required('Postal code is required'),
    country: Yup.string().required('Country is required')
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      title: 'Mr.', 
      firstName: initialData.firstName,
      lastName: initialData.lastName,
      street: '',
      city: '',
      postalCode: '',
      country: 'India' 
    },
    validationSchema: validationSchema,
    onSubmit: (values) => {
      setFormData(values);
      setShowModal(true); // Validation paas hone par Modal khulega
    },
  });

  // --- API CALL LOGIC ---
  const handleFinalSubmit = async () => {
    // Agar kisi wajah se user id na ho toh error show karein
    if (!initialData.userId) {
      presentToast({ message: 'Session expired. Please login again.', duration: 3000, color: 'danger', position: 'top' });
      return;
    }

    try {
      // Backend ke format ke hisaab se payload banaya
      const apiPayload = {
        userId: initialData.userId,
        title: formData.title,
        firstName: formData.firstName,
        lastName: formData.lastName,
        street: formData.street,
        city: formData.city,
        postalCode: formData.postalCode,
        country: formData.country
      };

      // Backend API par data bhejna (POST Request)
      const response = await axios.post('http://localhost:8090/api/addresses', apiPayload);

      console.log('Address Successfully Saved:', response.data);

      // Success message aur redirect
      setShowModal(false);
      history.push('/payment');

    } catch (error) {
      console.error('API Error:', error);
      presentToast({ 
        message: 'Failed to save billing details. Please try again.', 
        duration: 3000, 
        color: 'danger', 
        position: 'top' 
      });
    }
  };

  const allAgreed = agreements.rule1 && agreements.rule2 && agreements.rule3;

  return (
    <IonPage>
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/accounts" />
          </IonButtons>
          <IonTitle className="header-title">New Challenge</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="billing-page" scrollY={true}>
        {/* Top Stepper */}
        <div className="stepper-container">
          <div className="step-item active">
            <div className="step-icon-wrapper" style={{color: '#22c55e'}}><IonIcon icon={briefcaseOutline} /></div>
            <span className="step-label">1 Configure</span>
          </div>
          <div className="step-divider"></div>
          <div className="step-item active">
            <div className="step-icon-wrapper"><IonIcon icon={shieldCheckmarkOutline} /></div>
            <span className="step-label">2 Verify</span>
          </div>
          <div className="step-divider inactive"></div>
          <div className="step-item">
            <div className="step-icon-wrapper"><IonIcon icon={cashOutline} /></div>
            <span className="step-label">3 Pay</span>
          </div>
        </div>

        <div className="billing-container">
          <div className="billing-card">
            <div className="card-header">
              <button className="back-btn" onClick={() => history.goBack()}>
                <IonIcon icon={returnUpBackOutline} /> Back
              </button>
              <h2 className="card-title">Billing Details</h2>
            </div>

            <form onSubmit={formik.handleSubmit}>
              
              <div className="form-group">
                <label className="form-label">Title</label>
                <IonSelect 
                  className="billing-select"
                  interface="popover"
                  name="title"
                  value={formik.values.title}
                  onIonChange={(e) => formik.setFieldValue('title', e.detail.value)}
                >
                  <IonSelectOption value="Mr.">Mr.</IonSelectOption>
                  <IonSelectOption value="Mrs.">Mrs.</IonSelectOption>
                  <IonSelectOption value="Ms.">Ms.</IonSelectOption>
                  <IonSelectOption value="Mx.">Mx.</IonSelectOption>
                </IonSelect>
              </div>

              <div className="row-grid">
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <IonInput
                    className={`billing-input ${formik.touched.firstName && formik.errors.firstName ? 'has-error' : ''}`}
                    type="text"
                    name="firstName"
                    value={formik.values.firstName}
                    onIonInput={(e) => formik.setFieldValue('firstName', e.detail.value)}
                    onIonBlur={() => formik.setFieldTouched('firstName', true)}
                  />
                  {formik.touched.firstName && formik.errors.firstName && (
                    <div className="error-text">{formik.errors.firstName}</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Last name</label>
                  <IonInput
                    className={`billing-input ${formik.touched.lastName && formik.errors.lastName ? 'has-error' : ''}`}
                    type="text"
                    name="lastName"
                    value={formik.values.lastName}
                    onIonInput={(e) => formik.setFieldValue('lastName', e.detail.value)}
                    onIonBlur={() => formik.setFieldTouched('lastName', true)}
                  />
                  {formik.touched.lastName && formik.errors.lastName && (
                    <div className="error-text">{formik.errors.lastName}</div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Street</label>
                <IonInput
                  className={`billing-input ${formik.touched.street && formik.errors.street ? 'has-error' : ''}`}
                  type="text"
                  name="street"
                  value={formik.values.street}
                  onIonInput={(e) => formik.setFieldValue('street', e.detail.value)}
                  onIonBlur={() => formik.setFieldTouched('street', true)}
                />
                {formik.touched.street && formik.errors.street && (
                  <div className="error-text">{formik.errors.street}</div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">City</label>
                <IonInput
                  className={`billing-input ${formik.touched.city && formik.errors.city ? 'has-error' : ''}`}
                  type="text"
                  name="city"
                  value={formik.values.city}
                  onIonInput={(e) => formik.setFieldValue('city', e.detail.value)}
                  onIonBlur={() => formik.setFieldTouched('city', true)}
                />
                {formik.touched.city && formik.errors.city && (
                  <div className="error-text">{formik.errors.city}</div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Postal code</label>
                <IonInput
                  className={`billing-input ${formik.touched.postalCode && formik.errors.postalCode ? 'has-error' : ''}`}
                  type="tel"
                  name="postalCode"
                  value={formik.values.postalCode}
                  onIonInput={(e) => formik.setFieldValue('postalCode', e.detail.value)}
                  onIonBlur={() => formik.setFieldTouched('postalCode', true)}
                />
                {formik.touched.postalCode && formik.errors.postalCode && (
                  <div className="error-text">{formik.errors.postalCode}</div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Country</label>
                <IonSelect 
                  className="billing-select"
                  interface="action-sheet"
                  name="country"
                  value={formik.values.country}
                  onIonChange={(e) => formik.setFieldValue('country', e.detail.value)}
                >
                  {COUNTRIES_LIST.map((country, index) => (
                    <IonSelectOption key={index} value={country}>
                      {country}
                    </IonSelectOption>
                  ))}
                </IonSelect>
              </div>

              <IonButton expand="block" type="submit" className="proceed-btn">
                Proceed To Pay
              </IonButton>

            </form>
          </div>
        </div>

        {/* --- CUSTOM MODAL FOR AGREEMENTS --- */}
        <IonModal 
          isOpen={showModal} 
          onDidDismiss={() => setShowModal(false)}
          className="custom-modal"
        >
          <div className="modal-wrapper">
            <button className="modal-close-btn" onClick={() => setShowModal(false)}>
              <IonIcon icon={closeOutline} />
            </button>
            
            <h2 className="modal-title">Before you proceed</h2>
            <p className="modal-subtitle">Please agree to the trading rules</p>

            <div className="agreement-list">
              <div className="agreement-item">
                <IonCheckbox 
                  className="agreement-checkbox" 
                  checked={agreements.rule1}
                  onIonChange={e => setAgreements({...agreements, rule1: e.detail.checked})}
                />
                <p className="agreement-text">I have read and agreed to the <span className="green-link">Trading Rules</span>.</p>
              </div>

              <div className="agreement-item">
                <IonCheckbox 
                  className="agreement-checkbox" 
                  checked={agreements.rule2}
                  onIonChange={e => setAgreements({...agreements, rule2: e.detail.checked})}
                />
                <p className="agreement-text">I declare that all information filled are correct and corresponds to government issued identification.</p>
              </div>

              <div className="agreement-item">
                <IonCheckbox 
                  className="agreement-checkbox" 
                  checked={agreements.rule3}
                  onIonChange={e => setAgreements({...agreements, rule3: e.detail.checked})}
                />
                <p className="agreement-text">I declare that I have read and agreed with the <span className="green-link">Terms & Conditions</span>.</p>
              </div>
            </div>

            <IonButton 
              expand="block" 
              className="agree-btn" 
              disabled={!allAgreed} 
              onClick={handleFinalSubmit}
            >
              I Agree
            </IonButton>
          </div>
        </IonModal>

      </IonContent>

      <div className="fab-help">
        <IonIcon icon={chatbubbleEllipsesOutline} style={{fontSize: '18px'}} />
        Need Help?
      </div>
    </IonPage>
  );
};

export default BillingDetails;