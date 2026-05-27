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
  useIonToast,
  IonSpinner
} from '@ionic/react';
import {
  briefcaseOutline,
  shieldCheckmarkOutline,
  cashOutline,
  chatbubbleEllipsesOutline,
  returnUpBackOutline,
  closeOutline,
  addOutline,
  arrowBackOutline,
  trashOutline // Naya icon delete ke liye
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import './BillingDetails.css';

const COUNTRIES_LIST = [
  "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria", "Bahamas", "Bangladesh", "Belgium", "Brazil", "Canada", "China", "Colombia", "Denmark", "Egypt", "Finland", "France", "Germany", "Greece", "India", "Indonesia", "Ireland", "Israel", "Italy", "Japan", "Malaysia", "Mexico", "Nepal", "Netherlands", "New Zealand", "Norway", "Pakistan", "Philippines", "Poland", "Portugal", "Qatar", "Russia", "Saudi Arabia", "Singapore", "South Africa", "South Korea", "Spain", "Sri Lanka", "Sweden", "Switzerland", "Thailand", "Turkey", "United Arab Emirates", "United Kingdom", "United States", "Vietnam"
];

const BillingDetails: React.FC = () => {
  const history = useHistory();
  const [presentToast] = useIonToast();

  // --- NAYE STATES ---
  const [initialData, setInitialData] = useState({ firstName: '', lastName: '', userId: '' });
  const [addresses, setAddresses] = useState<any[]>([]); // Saved addresses ki list
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(true); // Form dikhana hai ya List
  const [isLoading, setIsLoading] = useState(true);

  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<any>(null);
  const [agreements, setAgreements] = useState({ rule1: false, rule2: false, rule3: false });

  // --- 1. GET API: Load User Details & Addresses ---
  useEffect(() => {
    const fetchUserData = async () => {
      const userDataStr = localStorage.getItem('user');
      if (userDataStr) {
        const userData = JSON.parse(userDataStr);
        const userId = userData.id || '';

        setInitialData({
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          userId: userId
        });

        if (userId) {
          try {
            const res = await axios.get(`https://crawling-deafness-colony.ngrok-free.dev/api/addresses/user/${userId}`,{headers: {
            'ngrok-skip-browser-warning': 'true'}
          });
            if (res.data && res.data.length > 0) {
              setAddresses(res.data);
              setSelectedAddressId(res.data[0].id); // Pehla address by default select
              setShowForm(false); // Agar address hai toh form mat dikhao, list dikhao
            } else {
              setShowForm(true); // Agar koi address nahi hai toh form dikhao
            }
          } catch (error) {
            console.error("Failed to fetch addresses:", error);
            setShowForm(true);
          }
        }
      }
      setIsLoading(false);
    };

    fetchUserData();
  }, []);

  // --- 2. DELETE: Address Delete karna ---
  // --- 2. PERMANENT DELETE: Address ko Database aur UI dono se hatana ---
  const handleDeleteAddress = async (e: any, addressId: string) => {
    e.stopPropagation(); // Box click event ko rokne ke liye

    try {
      // 1. Backend Database se delete karne ki API call
      // (Dhyan dein: Yahan hum man kar chal rahe hain ki aapki delete API ka route yehi hai)
      await axios.delete(`https://crawling-deafness-colony.ngrok-free.dev/api/addresses/${addressId}`, {headers: {
            'ngrok-skip-browser-warning': 'true'}
          });

      // 2. Agar API successful rahi, toh Frontend (React State) se bhi hata do
      const updatedList = addresses.filter(addr => addr.id !== addressId);
      setAddresses(updatedList);

      presentToast({ message: 'Address permanently deleted', duration: 2000, color: 'success', position: 'top' });

      // 3. Agar saare addresses delete ho gaye, toh naya form dikhao
      if (updatedList.length === 0) {
        setShowForm(true);
      } else if (selectedAddressId === addressId) {
        // Agar jo address delete kiya wo select tha, toh bache hue pehle address ko select kar do
        setSelectedAddressId(updatedList[0].id);
      }

    } catch (error) {
      console.error("Failed to delete address:", error);
      presentToast({ message: 'Failed to delete address. Please try again.', duration: 2000, color: 'danger', position: 'top' });
    }
  };

  // Formik Validation
  const validationSchema = Yup.object({
    title: Yup.string().required('Required'),
    firstName: Yup.string().required('Required'),
    lastName: Yup.string().required('Required'),
    street: Yup.string().required('Required'),
    city: Yup.string().matches(/^[A-Za-z\s]+$/, 'Only alphabets').required('Required'),
    postalCode: Yup.string().matches(/^[0-9]+$/, 'Only numbers').min(4, 'Too short').required('Required'),
    country: Yup.string().required('Required')
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      title: 'Mr.',
      firstName: initialData.firstName,
      lastName: initialData.lastName,
      street: '', city: '', postalCode: '', country: 'India'
    },
    validationSchema: validationSchema,
    onSubmit: (values) => {
      setFormData(values);
      setShowModal(true); // Form fill karke proceed
    },
  });

  // List se proceed karna (Bina naya form bhare)
  const handleProceedFromList = () => {
    if (!selectedAddressId) {
      presentToast({ message: 'Please select a billing address', duration: 2000, color: 'warning', position: 'top' });
      return;
    }
    setShowModal(true);
  };

  // --- 3. FINAL SUBMIT (POST API if new form, otherwise direct proceed) ---
  const handleFinalSubmit = async () => {
    if (!initialData.userId) {
      presentToast({ message: 'Session expired. Login again.', duration: 3000, color: 'danger', position: 'top' });
      return;
    }

    try {
      if (showForm) {
        // Naya address bhara gaya hai -> POST API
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
        await axios.post('https://crawling-deafness-colony.ngrok-free.dev/api/addresses', apiPayload, {headers: {
            'ngrok-skip-browser-warning': 'true'}
          });
        console.log('New Address Saved');
      } else {
        // Purana address use hua hai -> Direct proceed
        console.log('Using existing Address ID:', selectedAddressId);
      }

      setShowModal(false);
      history.push('/payment');

    } catch (error) {
      console.error('API Error:', error);
      presentToast({ message: 'Failed to process. Try again.', duration: 3000, color: 'danger', position: 'top' });
    }
  };

  const openTradingRules = () => {
    setShowModal(false);
    history.push('/trading-rules');
  };

  const allAgreed = agreements.rule1 && agreements.rule2 && agreements.rule3;

  return (
    <IonPage>
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff', '--padding-top':'20px'}}>
          {/* <IonButtons slot="start">
            <IonBackButton defaultHref="/accounts" />
          </IonButtons> */}
          <button className="back-icon-btn" onClick={() => history.goBack()}>
            <IonIcon icon={arrowBackOutline} />
          </button>
          <IonTitle className="header-title">New Challenge</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="billing-page" scrollY={true}>
        <div className="stepper-container">
          <div className="step-item active">
            <div className="step-icon-wrapper" style={{ color: '#22c55e' }}><IonIcon icon={briefcaseOutline} /></div>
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
              <button className="back-btn" onClick={() => {
                if (showForm && addresses.length > 0) setShowForm(false);
                else history.goBack();
              }}>
                <IonIcon icon={returnUpBackOutline} /> Back
              </button>
              <h2 className="card-title">Billing Details</h2>
            </div>

            {isLoading ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <IonSpinner color="success" />
              </div>
            ) : !showForm ? (

              /* ========================================= */
              /* LIST VIEW (Jo sketch mein banaya gaya hai) */
              /* ========================================= */
              /* ========================================= */
              /* LIST VIEW (Premium Dark Theme Fixed) */
              /* ========================================= */
              <div className="address-list-view">

                {/* Upar ka hissa: Addresses aur Add New button */}
                <div className="address-list-content">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`address-box ${selectedAddressId === addr.id ? 'selected' : ''}`}
                      onClick={() => setSelectedAddressId(addr.id)}
                    >
                      <div className="radio-circle">
                        {selectedAddressId === addr.id && <div className="inner-dot"></div>}
                      </div>

                      <div className="address-info">
                        <h4>{addr.firstName} {addr.lastName}</h4>
                        <p>{addr.street}, {addr.city}</p>
                        <p>{addr.postalCode}, {addr.country}</p>
                      </div>

                      <button className="delete-address-btn" onClick={(e) => handleDeleteAddress(e, addr.id)}>
                        <IonIcon icon={trashOutline} />
                      </button>
                    </div>
                  ))}

                  <button className="add-new-btn" onClick={() => setShowForm(true)}>
                    <IonIcon icon={addOutline} /> Add New Billing Details
                  </button>
                </div>

                {/* Niche ka hissa: Fixed Button */}
                <div className="fixed-bottom-btn">
                  <IonButton expand="block" onClick={handleProceedFromList} className="proceed-btn">
                    PROCEED TO PAY
                  </IonButton>
                </div>

              </div>

            ) : (

              /* ========================================= */
              /* FORM VIEW (Pehli baar ya Add New dabane par) */
              /* ========================================= */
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
                      value={formik.values.firstName}
                      onIonInput={(e) => formik.setFieldValue('firstName', e.detail.value)}
                      onIonBlur={() => formik.setFieldTouched('firstName', true)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last name</label>
                    <IonInput
                      className={`billing-input ${formik.touched.lastName && formik.errors.lastName ? 'has-error' : ''}`}
                      type="text"
                      value={formik.values.lastName}
                      onIonInput={(e) => formik.setFieldValue('lastName', e.detail.value)}
                      onIonBlur={() => formik.setFieldTouched('lastName', true)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Street</label>
                  <IonInput
                    className={`billing-input ${formik.touched.street && formik.errors.street ? 'has-error' : ''}`}
                    type="text"
                    value={formik.values.street}
                    onIonInput={(e) => formik.setFieldValue('street', e.detail.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">City</label>
                  <IonInput
                    className={`billing-input ${formik.touched.city && formik.errors.city ? 'has-error' : ''}`}
                    type="text"
                    value={formik.values.city}
                    onIonInput={(e) => formik.setFieldValue('city', e.detail.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Postal code</label>
                  <IonInput
                    className={`billing-input ${formik.touched.postalCode && formik.errors.postalCode ? 'has-error' : ''}`}
                    type="tel"
                    value={formik.values.postalCode}
                    onIonInput={(e) => formik.setFieldValue('postalCode', e.detail.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Country</label>
                  <IonSelect
                    className="billing-select"
                    interface="action-sheet"
                    value={formik.values.country}
                    onIonChange={(e) => formik.setFieldValue('country', e.detail.value)}
                  >
                    {COUNTRIES_LIST.map((country, idx) => (
                      <IonSelectOption key={idx} value={country}>{country}</IonSelectOption>
                    ))}
                  </IonSelect>
                </div>

                <IonButton expand="block" type="submit" className="proceed-btn">
                  Proceed To Pay
                </IonButton>

                {/* Cancel Button agar pehle se addresses exist karte hain */}
                {addresses.length > 0 && (
                  <IonButton fill="clear" color="medium" expand="block" onClick={() => setShowForm(false)}>
                    Cancel
                  </IonButton>
                )}
              </form>

            )}
          </div>
        </div>

        {/* AGREEMENTS MODAL */}
        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)} className="custom-modal">
          <div className="modal-wrapper">
            <button className="modal-close-btn" onClick={() => setShowModal(false)}>
              <IonIcon icon={closeOutline} />
            </button>
            <h2 className="modal-title">Before you proceed</h2>
            <p className="modal-subtitle">Please agree to the trading rules</p>

            <div className="agreement-list">
              <div className="agreement-item">
                <IonCheckbox className="agreement-checkbox" checked={agreements.rule1} onIonChange={e => setAgreements({ ...agreements, rule1: e.detail.checked })} />
                <p className="agreement-text">I have read and agreed to the <span className="green-link" onClick={openTradingRules}>Trading Rules</span>.</p>
              </div>
              <div className="agreement-item">
                <IonCheckbox className="agreement-checkbox" checked={agreements.rule2} onIonChange={e => setAgreements({ ...agreements, rule2: e.detail.checked })} />
                <p className="agreement-text">I declare that all information filled are correct and corresponds to government issued identification.</p>
              </div>
              <div className="agreement-item">
                <IonCheckbox className="agreement-checkbox" checked={agreements.rule3} onIonChange={e => setAgreements({ ...agreements, rule3: e.detail.checked })} />
                <p className="agreement-text">I declare that I have read and agreed with the <span className="green-link">Terms & Conditions</span>.</p>
              </div>
            </div>

            <IonButton expand="block" className="agree-btn" disabled={!allAgreed} onClick={handleFinalSubmit}>
              I Agree
            </IonButton>
          </div>
        </IonModal>

      </IonContent>

      <div className="fab-help">
        <IonIcon icon={chatbubbleEllipsesOutline} style={{ fontSize: '18px' }} />
        Need Help?
      </div>
    </IonPage>
  );
};

export default BillingDetails;