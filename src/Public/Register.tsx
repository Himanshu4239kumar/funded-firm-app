// src/auth/Register.tsx
import React, { useState } from 'react';
import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonCheckbox,
  IonIcon
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useIonToast } from '@ionic/react';
import { chevronDownOutline, eyeOutline, eyeOffOutline, ellipseOutline, checkmarkCircleOutline } from 'ionicons/icons';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import './Register.css';
import axios from 'axios';

const Register: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const history = useHistory();      
  const [presentToast] = useIonToast();
  // Toggle function for password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Yup Validation Schema with Strong Password rules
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

  // Formik Setup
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

        const response = await axios.post('https://crawling-deafness-colony.ngrok-free.dev/api/auth/signup', apiData, {headers: {
            'ngrok-skip-browser-warning': 'true'
          }});
        console.log('Registration Success:', response.data);


        // 1. Success Message Dikhayein
        presentToast({
          message: 'Account created successfully! Redirecting to login...',
          duration: 2000,
          color: 'success',
          position: 'top'
        });

        // 2. 1.5 Second baad automatically Login page par bhej dein
        setTimeout(() => {
          history.push('/login');
        }, 1500);

      } catch (error: any) {
        console.error('Registration Error:', error);

        // Agar backend se koi error aaye (jaise Number pehle se registered hai)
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
      <IonContent className="register-page" scrollY={true}>
        <div className="register-container">

          <div className="header-text">
            <h1>Create Account</h1>
            <p>Register now and start your trading journey.</p>
          </div>

          <form onSubmit={formik.handleSubmit}>

            {/* First Name Input */}
            <div className="input-group">
              <label className="input-label">First Name</label>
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

            {/* Last Name Input */}
            <div className="input-group">
              <label className="input-label">Last Name</label>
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

            {/* Email Input */}
            <div className="input-group">
              <label className="input-label">Email Address</label>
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

            {/* Phone Number Input (With Flag & Code) */}
            <div className="input-group">
              <label className="input-label">Phone Number</label>
              <IonInput
                className={`custom-input ${formik.touched.phone && formik.errors.phone ? 'has-error' : ''}`}
                type="tel"
                placeholder="Enter your phone"
                name="phone"
                value={formik.values.phone}
                autocapitalize="off"          
                onIonInput={(e) => formik.setFieldValue('phone', e.detail.value)}
                onIonBlur={() => formik.setFieldTouched('phone', true)}
              >
                {/* Custom Prefix Container */}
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

            {/* Password Input (New) */}
            {/* Password Input */}
            <div className="input-group">
              <label className="input-label">Password</label>
              <IonInput
                className={`custom-input ${formik.touched.password && formik.errors.password ? 'has-error' : ''}`}
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a strong password"
                name="password"
                value={formik.values.password}
                autocapitalize="off"         
                spellcheck={false}
                onIonInput={(e) => formik.setFieldValue('password', e.detail.value)}

                // Jab click karega tab rules dikhenge
                onIonFocus={() => setIsPasswordFocused(true)}

                // Jab bahar click karega tab rules hide honge aur Yup formik error trigger hoga
                onIonBlur={() => {
                  formik.setFieldTouched('password', true);
                  setIsPasswordFocused(false);
                }}
              >
                <IonIcon
                  slot="end"
                  icon={showPassword ? eyeOutline : eyeOffOutline}
                  className="eye-icon"
                  onMouseDown={(e) => e.preventDefault()} // Icon click karne par input se focus na hate
                  onClick={togglePasswordVisibility}
                />
              </IonInput>

              {/* Yup Error (Sirf tab dikhega jab user blur karega aur error hogi) */}
              {!isPasswordFocused && formik.touched.password && formik.errors.password ? (
                <div className="error-text">{formik.errors.password}</div>
              ) : null}

              {/* Dynamic Password Rules Box (Sirf focus par dikhega) */}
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

            {/* Terms Checkbox */}
            <div className="terms-row">
              <IonCheckbox
                className="custom-checkbox"
                checked={formik.values.agreeTerms}
                onIonChange={(e) => formik.setFieldValue('agreeTerms', e.detail.checked)}
              />
              <div className="terms-text">
                I agree to all the <a href="/terms" className="terms-link">Terms</a> & <a href="/privacy" className="terms-link">Privacy Policy</a>
              </div>
            </div>
            {formik.touched.agreeTerms && formik.errors.agreeTerms ? (
              <div className="error-text" style={{ marginTop: '-20px', marginBottom: '20px' }}>
                {formik.errors.agreeTerms}
              </div>
            ) : null}

            {/* Sign Up Button */}
            <IonButton expand="block" type="submit" className="sign-up-btn">
              Sign Up
            </IonButton>

          </form>

          {/* Login Link */}
          <div className="signin-footer">
            Already have an account?
            <a href="/login" className="signin-link">Sign In</a>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Register;