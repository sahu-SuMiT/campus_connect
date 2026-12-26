import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthLayout, { Field, Message, notices } from '../components/brand/AuthLayout';

axios.defaults.withCredentials = true;

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const initialRegisterData = {
  name: '', code: '', contactEmail: '', contactPhone: '', referralCode: '', password: ''
};

const CollegeLogin = () => {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState("login"); // "login" or "register"
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState(initialRegisterData);
  const [loading, setLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [emailCheckLoading, setEmailCheckLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [errors, setErrors] = useState({});
  const [registerStep, setRegisterStep] = useState(1);
  const [resendDisabled, setResendDisabled] = useState(true);
  const [resendTime, setResendTime] = useState(60);
  const [otpInputs, setOtpInputs] = useState(Array(6).fill(''));
  const [otpStatus, setOtpStatus] = useState('idle');
  const otpInputRefs = useRef([]);

  useEffect(() => {
    let timer;
    if (currentView === "register" && registerStep === 2) {
      setResendDisabled(true);
      setResendTime(60);
      setOtpStatus('idle');
      timer = setInterval(() => {
        setResendTime((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(timer);
            setResendDisabled(false);
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [currentView, registerStep]);

  const switchView = (view) => {
    setCurrentView(view);
    setFormData({ email: '', password: '' });
    setRegisterData(initialRegisterData);
    setErrors({});
    setMessage({ type: "", text: "" });
    setRegisterStep(1);
    setOtpInputs(Array(6).fill(''));
    setOtpStatus('idle');
  };

  const validateForm = () => {
    const newErrors = {};
    if (currentView === "register") {
      if (!registerData.name.trim()) {
        newErrors.name = "College name is required";
      }
      if (!registerData.code.trim()) {
        newErrors.code = "College code is required";
      }
      if (!registerData.contactEmail.trim()) {
        newErrors.contactEmail = "Contact email is required";
      } else if (!/\S+@\S+\.\S+/.test(registerData.contactEmail)) {
        newErrors.contactEmail = "Email is invalid";
      }
      if (!registerData.contactPhone.trim()) {
        newErrors.contactPhone = "Contact phone is required";
      }
    } else {
      if (!formData.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = "Email is invalid";
      }
      if (!formData.password) {
        newErrors.password = "Password is required";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (currentView === "register") {
      setRegisterData(prev => ({ ...prev, [name]: value }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleOtpInputChange = (e, index) => {
    const value = e.target.value;
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtpInputs = [...otpInputs];
      newOtpInputs[index] = value;
      setOtpInputs(newOtpInputs);
      if (value && index < 5 && otpInputRefs.current[index + 1]) {
        otpInputRefs.current[index + 1].focus();
      }

      if (newOtpInputs.every(input => input !== '')) {
        checkOtpVerificationStatus(newOtpInputs.join(''));
      }
    }
  };

  const checkOtpVerificationStatus = async (otp) => {
    setOtpStatus('verifying');
    setMessage({ type: "", text: "" });
    try {
      const res = await axios.post(`${apiUrl}/api/auth/register/check-otp`, {
        email: registerData.contactEmail,
        otp: otp,
        type: 'college'
      });
      if (res.data.valid) {
        setOtpStatus('verified');
      } else {
        setOtpStatus('error');
        setMessage({ type: "error", text: res.data.error || 'Invalid OTP.' });
        setOtpInputs(Array(6).fill(''));
        if (otpInputRefs.current[0]) otpInputRefs.current[0].focus();
      }
    } catch (err) {
      setOtpStatus('error');
      setMessage({ type: "error", text: err.response?.data?.error || 'Error verifying OTP.' });
      setOtpInputs(Array(6).fill(''));
      if (otpInputRefs.current[0]) otpInputRefs.current[0].focus();
    }
  };

  const handleResendOtp = async () => {
    setResendDisabled(true);
    setResendTime(60);
    setMessage({ type: "", text: "" });
    try {
      const res = await axios.post(`${apiUrl}/api/colleges/register/initiate`, {
        name: registerData.name,
        code: registerData.code,
        contactEmail: registerData.contactEmail,
        contactPhone: registerData.contactPhone,
        referralCode: registerData.referralCode
      });
      setMessage({ type: "success", text: 'New OTP sent to your email.' });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.error || 'Error resending OTP.' });
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await axios.post(`${apiUrl}/api/auth/college-admin`, formData);
      const { _id, name, role } = response.data;
      localStorage.setItem('collegeId', _id);
      localStorage.setItem('collegeName', name);
      localStorage.setItem('userRole', role);

      setMessage({ type: "success", text: "Login successful! Redirecting..." });
      setTimeout(() => {
      navigate(`/college/${_id}/dashboard`);
      }, 1000);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.error || 'Error during login.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterStep1 = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setEmailCheckLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await axios.post(`${apiUrl}/api/colleges/register/initiate`, {
        name: registerData.name,
        code: registerData.code,
        contactEmail: registerData.contactEmail,
        contactPhone: registerData.contactPhone,
        referralCode: registerData.referralCode
      });
      setMessage({ type: "success", text: res.data.message || 'OTP sent to your email.' });
      setRegisterStep(2);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.error || 'Error initiating registration.' });
    } finally {
      setEmailCheckLoading(false);
    }
  };

  const handleRegisterStep2 = async (e) => {
    e.preventDefault();
    setRegisterLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const password = e.target.password.value;
      const confirmPassword = e.target.confirmPassword.value;
      if (password !== confirmPassword) {
        setMessage({ type: "error", text: 'Passwords do not match.' });
        return;
      }
      const res = await axios.post(`${apiUrl}/api/colleges/register/verify`, {
        email: registerData.contactEmail,
        otp: otpInputs.join(''),
        password,
        confirmPassword
      });
      setMessage({ type: "success", text: 'Registration successful! Redirecting to login...' });
      setTimeout(() => {
        switchView('login');
      }, 2000);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.error || 'Error completing registration.' });
    } finally {
      setRegisterLoading(false);
    }
  };

  const renderLoginForm = () => (
    <form onSubmit={handleLoginSubmit} noValidate>
      <Field label="Email address" id="login-email" name="email" type="email" autoComplete="email"
        value={formData.email} onChange={handleChange} error={errors.email} />
      <Field label="Password" id="login-password" name="password" type="password" autoComplete="current-password"
        value={formData.password} onChange={handleChange} error={errors.password} />
      <Link className="au-text au-right" to="/college/forgot-password">Forgot password?</Link>
      <button type="submit" className="lp-btn lp-btn-pink" disabled={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );

  const renderRegisterStep1 = () => (
    <form onSubmit={handleRegisterStep1} noValidate>
      <Field label="College name" id="register-name" name="name" autoComplete="organization"
        value={registerData.name} onChange={handleChange} error={errors.name} />
      <Field label="College code" id="register-code" name="code" autoComplete="off"
        value={registerData.code} onChange={handleChange} error={errors.code} />
      <Field label="Contact email" id="register-email" name="contactEmail" type="email" autoComplete="email"
        value={registerData.contactEmail} onChange={handleChange} error={errors.contactEmail} />
      <Field label="Contact phone" id="register-phone" name="contactPhone" type="tel" autoComplete="tel"
        value={registerData.contactPhone} onChange={handleChange} error={errors.contactPhone} />
      <Field label="Referral code (optional)" id="referralCode" name="referralCode" autoComplete="off"
        value={registerData.referralCode} onChange={handleChange} />
      <button type="submit" className="lp-btn lp-btn-pink" disabled={emailCheckLoading}>
        {emailCheckLoading ? "Sending code…" : "Send code"}
      </button>
    </form>
  );

  const renderRegisterStep2 = () => (
    <form onSubmit={handleRegisterStep2}>
      <div>
        <div className="au-otp" role="group" aria-label="6-digit code">
          {otpInputs.map((otp, index) => (
            <input
              key={index}
              ref={(el) => { otpInputRefs.current[index] = el; }}
              type="text"
              inputMode="numeric"
              maxLength="1"
              aria-label={`Digit ${index + 1}`}
              autoComplete="one-time-code"
              value={otp}
              onChange={(e) => handleOtpInputChange(e, index)}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !otpInputs[index] && index > 0) {
                  otpInputRefs.current[index - 1].focus();
                }
              }}
            />
          ))}
        </div>
        <div className="au-otp-row">
          <span role="status">
            {{ verifying: 'Checking…', verified: 'Code confirmed', error: 'Code not accepted' }[otpStatus]}
          </span>
          <button type="button" className="au-text" onClick={handleResendOtp} disabled={resendDisabled}>
            {resendDisabled ? `Resend code (${resendTime}s)` : 'Resend code'}
          </button>
        </div>
      </div>
      <Field label="New password" id="register-password" name="password" type="password" autoComplete="new-password" required />
      <Field label="Confirm password" id="register-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required />
      <div className="au-pair">
        <button type="button" className="lp-btn lp-btn-line" onClick={() => setRegisterStep(1)}>Back</button>
        <button type="submit" className="lp-btn lp-btn-pink" disabled={registerLoading || otpStatus !== 'verified'}>
          {registerLoading ? "Creating account…" : "Create account"}
        </button>
      </div>
    </form>
  );

  const isLogin = currentView === "login";

  return (
    <AuthLayout
      heading={isLogin ? "College login" : "Register your college"}
      intro={isLogin
        ? "Sign in with your college's contact email."
        : registerStep === 1
          ? "We'll email a code to confirm the address."
          : `Enter the code sent to ${registerData.contactEmail}, then choose a password.`}
      notice={notices.college}
      demo={{ email: "placement@unom.ac.in", password: "unom123" }}
    >
      <Message type={message.type}>{message.text}</Message>
      {isLogin && renderLoginForm()}
      {!isLogin && registerStep === 1 && renderRegisterStep1()}
      {!isLogin && registerStep === 2 && renderRegisterStep2()}
      <p className="au-foot">
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <button type="button" className="au-text" onClick={() => switchView(isLogin ? "register" : "login")}>
          {isLogin ? "Register your college" : "Sign in"}
        </button>
      </p>
    </AuthLayout>
  );
};

export default CollegeLogin;
