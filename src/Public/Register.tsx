// src/auth/Register.tsx
import React, { useState } from 'react';
import {
  IonPage,
  IonContent,
  IonInput,
  IonCheckbox,
  IonIcon,
  IonSpinner
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useIonToast } from '@ionic/react';
import { chevronDownOutline, eyeOutline, eyeOffOutline, ellipseOutline, checkmarkCircleOutline } from 'ionicons/icons';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import './Register.css';

const Register: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const history = useHistory();      
  const [presentToast] = useIonToast();

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const validationSchema = Yup.object({
    firstName: Yup.string()
      .matches(/^[A-Z]/, 'First letter must be capital')
      .min(2, 'First name is too short')
      .required('First name is required'),
    lastName: Yup.string()
      .matches(/^[A-Z]/, 'First letter must be capital')
      .min(2, 'Last name is too short')
      .required('Last name is required'),
    email: Yup.string()
      .email('Please enter a valid email address')
      .required('Email is required'),
    phone: Yup.string()
      .matches(/^[6-9][0-9]{9}$/, 'Invalid number. Must be 10 digits and start with 6, 7, 8, or 9')
      .matches(/^[0-9]+$/, 'Must be only digits')
      .required('Phone number is required'),
    password: Yup.string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters')
      .matches(/[A-Z]/, 'Must contain at least one uppercase letter')
      .matches(/[0-9]/, 'Must contain at least one number')
      .matches(/[!@#$%^&*(),.?":{}|<>]/, 'Must contain at least one special symbol'),
    agreeTerms: Yup.boolean()
      .oneOf([true], 'You must agree to the terms and privacy policy')
  });

  const formik = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      agreeTerms: false
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const apiData = {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          username: values.phone,
          password: values.password
        };

        const response = await axios.post('https://backend-server-snowy.vercel.app/api/auth/signup', apiData);
        console.log('Registration Success:', response.data);

        presentToast({
          message: 'Account created successfully! Redirecting...',
          duration: 2000,
          color: 'success',
          position: 'top'
        });

        setTimeout(() => {
          history.push('/login');
        }, 1500);

      } catch (error: any) {
        console.error('Registration Error:', error);
        const errorMsg = error.response?.data?.message || 'Registration failed. Try again.';
        presentToast({
          message: errorMsg,
          duration: 3000,
          color: 'danger',
          position: 'top'
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <IonPage>
      <IonContent className="register-page-bg" scrollY={true}>
        <div className="register-wrapper">
          
          {/* 🚨 PREMIUM GLOWING CARD */}
          <div className="register-glow-card">
            <div className="register-card-inner">

              <div className="register-header">
                <h2>Create Account</h2>
                <p>Register now and start your trading journey.</p>
              </div>

              <form onSubmit={formik.handleSubmit}>

                {/* 2-COLUMN GRID FOR NAMES */}
                <div className="form-row">
                  <div className="input-group">
                    <label className="input-label">FIRST NAME</label>
                    <IonInput
                      className={`custom-input ${formik.touched.firstName && formik.errors.firstName ? 'has-error' : ''}`}
                      type="text"
                      placeholder="Enter your first name"
                      name="firstName"
                      value={formik.values.firstName}
                      onIonInput={(e) => formik.setFieldValue('firstName', e.detail.value)}
                      onIonBlur={() => formik.setFieldTouched('firstName', true)}
                    />
                    {formik.touched.firstName && formik.errors.firstName ? (
                      <div className="error-text">{formik.errors.firstName}</div>
                    ) : null}
                  </div>

                  <div className="input-group">
                    <label className="input-label">LAST NAME</label>
                    <IonInput
                      className={`custom-input ${formik.touched.lastName && formik.errors.lastName ? 'has-error' : ''}`}
                      type="text"
                      placeholder="Enter your last name"
                      name="lastName"
                      value={formik.values.lastName}
                      onIonInput={(e) => formik.setFieldValue('lastName', e.detail.value)}
                      onIonBlur={() => formik.setFieldTouched('lastName', true)}
                    />
                    {formik.touched.lastName && formik.errors.lastName ? (
                      <div className="error-text">{formik.errors.lastName}</div>
                    ) : null}
                  </div>
                </div>

                {/* EMAIL */}
                <div className="input-group">
                  <label className="input-label">EMAIL ADDRESS</label>
                  <IonInput
                    className={`custom-input ${formik.touched.email && formik.errors.email ? 'has-error' : ''}`}
                    type="email"
                    placeholder="Enter your email"
                    name="email"
                    value={formik.values.email}
                    autocapitalize="off"        
                    spellcheck={false}
                    onIonInput={(e) => formik.setFieldValue('email', e.detail.value)}
                    onIonBlur={() => formik.setFieldTouched('email', true)}
                  />
                  {formik.touched.email && formik.errors.email ? (
                    <div className="error-text">{formik.errors.email}</div>
                  ) : null}
                </div>

                {/* PHONE */}
                <div className="input-group">
                  <label className="input-label">PHONE NUMBER</label>
                  <IonInput
                    className={`custom-input phone-input ${formik.touched.phone && formik.errors.phone ? 'has-error' : ''}`}
                    type="tel"
                    placeholder="Enter your phone"
                    name="phone"
                    value={formik.values.phone}
                    autocapitalize="off"          
                    onIonInput={(e) => formik.setFieldValue('phone', e.detail.value)}
                    onIonBlur={() => formik.setFieldTouched('phone', true)}
                  >
                    <div slot="start" className="phone-prefix">
                      <span className="flag-icon">🇮🇳</span>
                      <span className="prefix-text">+91</span>
                      <IonIcon icon={chevronDownOutline} className="prefix-dropdown-icon" />
                      <div className="vertical-divider"></div>
                    </div>
                  </IonInput>
                  {formik.touched.phone && formik.errors.phone ? (
                    <div className="error-text">{formik.errors.phone}</div>
                  ) : null}
                </div>

                {/* PASSWORD */}
                <div className="input-group">
                  <label className="input-label">PASSWORD</label>
                  <IonInput
                    className={`custom-input ${formik.touched.password && formik.errors.password ? 'has-error' : ''}`}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a strong password"
                    name="password"
                    value={formik.values.password}
                    autocapitalize="off"        
                    spellcheck={false}
                    onIonInput={(e) => formik.setFieldValue('password', e.detail.value)}
                    onIonFocus={() => setIsPasswordFocused(true)}
                    onIonBlur={() => {
                      formik.setFieldTouched('password', true);
                      setIsPasswordFocused(false);
                    }}
                  >
                    <IonIcon
                      slot="end"
                      icon={showPassword ? eyeOutline : eyeOffOutline}
                      className="eye-icon"
                      onMouseDown={(e) => e.preventDefault()} 
                      onClick={togglePasswordVisibility}
                    />
                  </IonInput>

                  {!isPasswordFocused && formik.touched.password && formik.errors.password ? (
                    <div className="error-text">{formik.errors.password}</div>
                  ) : null}

                  {isPasswordFocused && (
                    <div className="password-rules-box">
                      <div className={`rule-item ${formik.values.password.length >= 8 ? 'valid' : ''}`}>
                        <IonIcon icon={formik.values.password.length >= 8 ? checkmarkCircleOutline : ellipseOutline} className="rule-icon" />
                        At least 8 characters
                      </div>
                      <div className={`rule-item ${/[A-Z]/.test(formik.values.password) ? 'valid' : ''}`}>
                        <IonIcon icon={/[A-Z]/.test(formik.values.password) ? checkmarkCircleOutline : ellipseOutline} className="rule-icon" />
                        At least 1 uppercase letter
                      </div>
                      <div className={`rule-item ${/[0-9]/.test(formik.values.password) ? 'valid' : ''}`}>
                        <IonIcon icon={/[0-9]/.test(formik.values.password) ? checkmarkCircleOutline : ellipseOutline} className="rule-icon" />
                        At least 1 number
                      </div>
                      <div className={`rule-item ${/[!@#$%^&*(),.?":{}|<>]/.test(formik.values.password) ? 'valid' : ''}`}>
                        <IonIcon icon={/[!@#$%^&*(),.?":{}|<>]/.test(formik.values.password) ? checkmarkCircleOutline : ellipseOutline} className="rule-icon" />
                        At least 1 special symbol
                      </div>
                    </div>
                  )}
                </div>

                {/* TERMS */}
                <div className="terms-row">
                  <IonCheckbox
                    className="custom-checkbox"
                    checked={formik.values.agreeTerms}
                    onIonChange={(e) => formik.setFieldValue('agreeTerms', e.detail.checked)}
                  />
                  <div className="terms-text">
                    I agree to all the <a href="/terms" className="green-link">Terms</a> & <a href="/privacy" className="green-link">Privacy Policy</a>
                  </div>
                </div>
                {formik.touched.agreeTerms && formik.errors.agreeTerms ? (
                  <div className="error-text" style={{ marginTop: '-15px', marginBottom: '20px' }}>
                    {formik.errors.agreeTerms as string}
                  </div>
                ) : null}

                {/* 🚨 WHITE SIGN UP BUTTON */}
                <button type="submit" className="btn-white-signup" disabled={formik.isSubmitting}>
                  {formik.isSubmitting ? <IonSpinner name="crescent" color="dark" /> : 'SIGN UP'}
                </button>

              </form>

              <div className="signin-footer">
                Already have an account?
                <a href="/login" className="signin-link">Sign In</a>
              </div>

            </div>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Register;