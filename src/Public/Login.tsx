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
import { eyeOutline, eyeOffOutline, logoGoogle } from 'ionicons/icons';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import './Login.css';

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);

  // Validation Schema using Yup
  const validationSchema = Yup.object({
    email: Yup.string()
      .email('Please enter a valid email address')
      .required('Email is required'),
    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
    rememberMe: Yup.boolean()
  });

  // Formik Setup
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
      rememberMe: false
    },
    validationSchema: validationSchema,
    onSubmit: (values) => {
      // Yahan aap apna login API call kar sakte hain
      console.log('Form Submitted successfully:', values);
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
            
            {/* Email Input */}
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <IonInput
                className={`custom-input ${formik.touched.email && formik.errors.email ? 'has-error' : ''}`}
                type="email"
                placeholder="Enter your email"
                name="email"
                value={formik.values.email}
                onIonInput={(e) => formik.setFieldValue('email', e.detail.value)}
                onIonBlur={() => formik.setFieldTouched('email', true)}
              />
              {formik.touched.email && formik.errors.email ? (
                <div className="error-text">{formik.errors.email}</div>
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
