// src/auth/Login.tsx
import React, { useState } from 'react';
import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonIcon,
  IonCheckbox,
  useIonToast
} from '@ionic/react';
import { eyeOutline, eyeOffOutline, logoGoogle, chevronDownOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import './Login.css';

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [presentToast] = useIonToast();
  const history = useHistory();

  // Validation Schema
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
      phone: '',
      password: '',
      rememberMe: false
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const response = await axios.post('https://crawling-deafness-colony.ngrok-free.dev/api/auth/signin',

          {
            username: values.phone,
            password: values.password
          },
          {
           
            headers: {
              'ngrok-skip-browser-warning': 'true'
            }
          }
        );

        if (response.data.accessToken) {
          console.log('Login Success:', response.data);

          localStorage.setItem('token', response.data.accessToken);
          localStorage.setItem('user', JSON.stringify(response.data));

          presentToast({
            message: 'Welcome back! Login Successful.',
            duration: 1000, // 1 second ka message
            color: 'success',
            position: 'top'
          });


          // Redirect Logic: 1 second baad Admin check karke rasta decide karega
          // Redirect Logic: 1 second baad Admin check karke rasta decide karega
          setTimeout(() => {
            // Backend se jo data aaya hai usko nikalna
            const userData = response.data.user || response.data;
            const roles = userData.roles || [];

            // YEH HAI BULLETPROOF CHECK:
            // Yeh check karega ki role id direct array mein hai, ya kisi object ke andar hai, ya direct "ROLE_ADMIN" likha hai
            const isAdmin = roles.some((role: any) =>
              role === "69fb49d0e3f5fe8133be262e" ||       // Agar direct ID aa rahi hai
              role._id === "69fb49d0e3f5fe8133be262e" ||   // Agar object ke andar _id hai
              role.name === "ROLE_ADMIN" ||                // Agar role ka naam aa raha hai
              role === "ROLE_ADMIN"                        // Agar direct array of strings hai
            );

            console.log("Is User Admin? :", isAdmin); // F12 daba kar console mein check karne ke liye

            if (isAdmin) {
              // Agar login karne wala Admin hai, toh seedha Admin Panel par!
              window.location.href = '/admin/payouts';
            } else {
              // Agar normal user hai, toh Home par bhejo
              window.location.href = '/buy-challenge';
            }
          }, 1000);
        }
      } catch (error: any) {
        console.error('Login Error:', error);

        const errorMsg = error.response?.data?.message || 'Invalid phone number or password.';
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

            {/* Phone Number Input */}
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