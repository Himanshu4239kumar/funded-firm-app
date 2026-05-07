// src/auth/Login.tsx
import React, { useState } from 'react';
import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonIcon,
  IonCheckbox
} from '@ionic/react';
import { eyeOutline, eyeOffOutline, logoGoogle, chevronDownOutline } from 'ionicons/icons';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import './Login.css';

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);

  // Validation Schema using Yup (Email removed, Phone added)
  const validationSchema = Yup.object({
    phone: Yup.string()
      .matches(/^[6-9][0-9]{9}$/, 'Invalid number. Must be 10 digits and start with 6-9')
      .required('Phone number is required'),
    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
    rememberMe: Yup.boolean()
  });

  // Formik Setup
  const formik = useFormik({
    initialValues: {
      phone: '', // Changed from email to phone
      password: '',
      rememberMe: false
    },
    validationSchema: validationSchema,
    onSubmit: (values) => {
      // Yahan aap apna login API call kar sakte hain
      console.log('Login Form Submitted successfully:', values);
    },
  });

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <IonPage>
      <IonContent className="login-page" scrollY={true}>
        <div className="login-container">
          
          <div className="header-text">
            <h1>Welcome Back</h1>
            <p>Please enter your details to continue.</p>
          </div>

          <form onSubmit={formik.handleSubmit}>
            
            {/* Phone Number Input (Replaced Email) */}
            <div className="input-group">
              <label className="input-label">Phone Number</label>
              <IonInput
                className={`custom-input ${formik.touched.phone && formik.errors.phone ? 'has-error' : ''}`}
                type="tel"
                placeholder="Enter your phone"
                name="phone"
                value={formik.values.phone}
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

            {/* Password Input */}
            <div className="input-group">
              <label className="input-label">Password</label>
              <IonInput
                className={`custom-input ${formik.touched.password && formik.errors.password ? 'has-error' : ''}`}
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                name="password"
                value={formik.values.password}
                onIonInput={(e) => formik.setFieldValue('password', e.detail.value)}
                onIonBlur={() => formik.setFieldTouched('password', true)}
              >
                <IonIcon 
                  slot="end" 
                  icon={showPassword ? eyeOutline : eyeOffOutline} 
                  className="eye-icon"
                  onClick={togglePasswordVisibility}
                />
              </IonInput>
              {formik.touched.password && formik.errors.password ? (
                <div className="error-text">{formik.errors.password}</div>
              ) : null}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="options-row">
              <div className="remember-me">
                <IonCheckbox 
                  className="custom-checkbox"
                  checked={formik.values.rememberMe}
                  onIonChange={(e) => formik.setFieldValue('rememberMe', e.detail.checked)}
                />
                <label>Remember for 30 days</label>
              </div>
              <a href="/forgot-password" className="forgot-link">Forgot Password</a>
            </div>

            {/* Sign In Button */}
            <IonButton expand="block" type="submit" className="sign-in-btn">
              Sign In
            </IonButton>

          </form>

          {/* Divider */}
          <div className="divider">or</div>

          {/* Google Login Button */}
          <IonButton expand="block" className="google-btn" type="button">
            <IonIcon icon={logoGoogle} />
            Continue with Google
          </IonButton>

          {/* Sign Up Link */}
          <div className="signup-footer">
            Don't have an account? 
            <a href="/register" className="signup-link">Sign Up</a>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;