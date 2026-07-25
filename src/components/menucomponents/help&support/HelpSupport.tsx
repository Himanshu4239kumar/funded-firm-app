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
import { arrowBackOutline, mailOutline } from 'ionicons/icons';
import './HelpSupport.css';
import axios from 'axios';

const HelpSupport: React.FC = () => {
  const [formData, setFormData] = useState({
    mt5Id: '',
    email: '',
    mobile: '',
    category: '',
    description: ''
  });

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const response = await axios.post('https://backend-server-snowy.vercel.app/api/tickets/create', formData);
      if (response.data.success) {
        alert("Your ticket has been submitted successfully!");
        setFormData({ mt5Id: '', email: '', mobile: '', category: '', description: '' });
      }
    } catch (error) {
      alert("Failed to submit ticket.");
    }
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar className="support-toolbar">
          <IonButtons slot="start">
            <IonBackButton icon={arrowBackOutline} text="" defaultHref="/app/menu" />
          </IonButtons>
          <IonTitle>Help & Support</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="support-content" scrollY={true}>
        <div className="support-page-wrapper">
          <div className="support-container">

            <div className="support-header-text">
              <h2>MT5 Support</h2>
              <p>Having an issue? Submit your details and we'll help you out.</p>
            </div>

            {/* 🚨 NAYA 2-COLUMN LAYOUT YAHAN SE START HOTA HAI */}
            <div className="support-layout">

              {/* LEFT SIDE: TUMHARA GLOWING FORM */}
              <div className="support-form-card">
                <div className="support-form-card-inner">
                  <form onSubmit={handleSubmit}>

                    <div className="form-row">
                      <div className="form-group half-width">
                        <label>MT5 ID</label>
                        <input
                          type="text"
                          name="mt5Id"
                          placeholder="Enter your MT5 ID"
                          value={formData.mt5Id}
                          onChange={handleChange}
                          className="custom-input"
                        />
                      </div>
                      <div className="form-group half-width">
                        <label>Email</label>
                        <input
                          type="email"
                          name="email"
                          placeholder="Enter your email"
                          value={formData.email}
                          onChange={handleChange}
                          className="custom-input"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Mobile Number</label>
                      <div className="mobile-input-wrapper">
                        <div className="country-code">
                          <span className="code-text">IN</span>
                          <span className="dropdown-arrow">▼</span>
                          <span className="code-text" style={{ marginLeft: '4px' }}>+91</span>
                        </div>
                        <input
                          type="tel"
                          name="mobile"
                          placeholder="Enter mobile number"
                          value={formData.mobile}
                          onChange={handleChange}
                          className="mobile-input-field"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Issue Category</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="custom-input custom-select"
                      >
                        <option value="" disabled>Select a category</option>
                        <option value="login">Login Issue</option>
                        <option value="payment">Payment Issue</option>
                        <option value="technical">Technical Glitch</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Detailed Description</label>
                      <textarea
                        name="description"
                        placeholder="Describe your issue in detail..."
                        rows={4}
                        value={formData.description}
                        onChange={handleChange}
                        className="custom-input custom-textarea"
                      />
                    </div>

                    <div className="form-actions">
                      <button type="button" className="btn-cancel">
                        Cancel
                      </button>
                      <button type="submit" className="btn-submit">
                        Submit Ticket
                      </button>
                    </div>

                  </form>
                </div>
              </div>

              {/* RIGHT SIDE: DIRECT EMAIL CARD */}
              <div className="support-email-card">
                <div className="email-card-inner">
                  <div className="icon-wrapper">
                    <IonIcon icon={mailOutline} className="mail-icon" />
                  </div>
                  <h3>Direct Mail</h3>
                  <p>Prefer writing an email? Send us your queries directly and our team will get back to you.</p>

                  {/* mailto: link user ka mail app open kar dega */}
                  <a href="mailto:latustrade@gmail.com" className="mail-btn">
                    latustrade@gmail.com
                  </a>
                </div>
              </div>

            </div> {/* END OF LAYOUT */}

          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default HelpSupport;