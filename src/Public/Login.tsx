// src/auth/Login.tsx
import React, { useState, useMemo } from 'react';
import {
  IonPage,
  IonContent,
  IonInput,
  IonIcon,
  IonCheckbox,
  useIonToast,
  IonSpinner
} from '@ionic/react';
import { 
  eyeOutline, 
  eyeOffOutline, 
  logoGoogle, 
  chevronDownOutline,
  callOutline,
  lockClosedOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import './Login.css';

// 🌍 1. COUNTRY LIST DATA (Flags + Codes)
const countries = [
  { iso: 'IN', flag: '🇮🇳', code: '+91' },
  { iso: 'US', flag: '🇺🇸', code: '+1' },
  { iso: 'UK', flag: '🇬🇧', code: '+44' },
  { iso: 'AE', flag: '🇦🇪', code: '+971' },
  { iso: 'CA', flag: '🇨🇦', code: '+1' },
  { iso: 'AU', flag: '🇦🇺', code: '+61' },
  { iso: 'SG', flag: '🇸🇬', code: '+65' }
];

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(countries[0]); // Default 🇮🇳 +91
  const [presentToast] = useIonToast();
  const history = useHistory();

  // 🌍 2. DYNAMIC VALIDATION LOGIC
  const validationSchema = useMemo(() => {
    return Yup.object({
      phone: Yup.string()
        .required('Phone number is required')
        .test('is-valid-phone', 'Invalid phone number', function (value) {
          if (!value) return false;
          // India ke liye strict 10 digits
          if (selectedCountry.iso === 'IN') {
            return /^[6-9][0-9]{9}$/.test(value);
          }
          // Baaki countries ke liye 6 se 15 digits
          return /^[0-9]{6,15}$/.test(value);
        }),
      password: Yup.string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
      rememberMe: Yup.boolean()
    });
  }, [selectedCountry]);

  // Formik Setup
  const formik = useFormik({
    initialValues: {
      phone: '',
      password: '',
      rememberMe: false
    },
    enableReinitialize: true,
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const response = await axios.post('https://backend-server-snowy.vercel.app/api/auth/signin', {
          username: values.phone,
          password: values.password
        });

        if (response.data.accessToken) {
          localStorage.setItem('token', response.data.accessToken);
          localStorage.setItem('user', JSON.stringify(response.data));

          presentToast({
            message: 'Welcome back! Login Successful.',
            color: 'success',
            position: 'top'
          });

          setTimeout(() => {
            const userData = response.data.user || response.data;
            const roles = userData.roles || [];

            const isAdmin = roles.some((role: any) =>
              role === "69fb49d0e3f5fe8133be262e" || 
              role._id === "69fb49d0e3f5fe8133be262e" || 
              role.name === "ROLE_ADMIN" || 
              role === "ROLE_ADMIN" 
            );

            if (isAdmin) {
              window.location.href = '/admin/payouts';
            } else {
              window.location.href = '/buy-challenge';
            }
          }, 1000);
        }
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Invalid phone number or password.';
        presentToast({
          message: errorMsg,
          duration: 2000,
          color: 'danger',
          position: 'top'
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <IonPage>
      <IonContent className="login-page-bg" scrollY={true}>
        
        {/* 🌟 AMBIENT BACKGROUND LIGHT BLOBS */}
        <div className="bg-glow-blob blob-1"></div>
        <div className="bg-glow-blob blob-2"></div>

        <div className="login-wrapper">

          {/* 🚨 ULTRA GLOWING CARD */}
          <div className="login-glow-card">
            <div className="login-card-inner">

              {/* Header Title */}
              <div className="header-text">
                <span className="brand-badge">PORTAL LOGIN</span>
                <h2>Welcome Back</h2>
                <p>Please enter your credentials to access your trading account.</p>
              </div>

              <form onSubmit={formik.handleSubmit}>

                {/* Phone Number Input */}
                <div className="input-group">
                  <label className="input-label">
                    <IonIcon icon={callOutline} className="label-icon" /> PHONE NUMBER
                  </label>
                  <IonInput
                    className={`custom-input phone-input ${formik.touched.phone && formik.errors.phone ? 'has-error' : ''}`}
                    type="tel"
                    placeholder="Enter your phone"
                    name="phone"
                    value={formik.values.phone}
                    onIonInput={(e) => formik.setFieldValue('phone', e.detail.value)}
                    onIonBlur={() => formik.setFieldTouched('phone', true)}
                  >
                    
                    {/* 🌍 3. PREMIUM FLAG DROPDOWN */}
                    <div slot="start" className="phone-prefix">
                      <select 
                        className="country-select"
                        value={selectedCountry.iso}
                        onChange={(e) => {
                          const c = countries.find(x => x.iso === e.target.value);
                          if (c) setSelectedCountry(c);
                        }}
                      >
                        {countries.map((c) => (
                          <option key={c.iso} value={c.iso}>
                            {c.flag} {c.code}
                          </option>
                        ))}
                      </select>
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
                  <label className="input-label">
                    <IonIcon icon={lockClosedOutline} className="label-icon" /> PASSWORD
                  </label>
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
                  <a href="/forgot-password" className="green-link">Forgot Password?</a>
                </div>

                {/* 🚨 ULTRA SHIMMER SIGN IN BUTTON */}
                <button type="submit" className="btn-ultra-signin" disabled={formik.isSubmitting}>
                  {formik.isSubmitting ? <IonSpinner name="crescent" color="dark" /> : 'SIGN IN'}
                </button>

              </form>

              {/* Divider */}
              <div className="divider"><span>OR CONTINUE WITH</span></div>

              {/* 🚨 GLASS GOOGLE BUTTON */}
              <button type="button" className="btn-glass-google">
                <IonIcon icon={logoGoogle} className="google-icon" />
                Continue with Google
              </button>

              {/* Sign Up Link */}
              <div className="signup-footer">
                Don't have an account?
                <a href="/register" className="green-link" style={{ marginLeft: '6px' }}>Create Account</a>
              </div>

            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;