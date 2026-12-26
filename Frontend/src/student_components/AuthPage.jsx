import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, { Field, Message, notices } from "../components/brand/AuthLayout";

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const AuthPage = ({ onAuthSuccess }) => {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState("login");
  const [registerStep, setRegisterStep] = useState(1); // 1: info, 2: otp, 3: password
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    referralCode: "",
    password: "",
  });
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [errors, setErrors] = useState({});

  const switchView = (view) => {
    setCurrentView(view);
    setRegisterStep(1);
    setFormData({ name: "", email: "", phone: "", referralCode: "", password: "" });
    setErrors({});
    setMessage({ type: "", text: "" });
    setOtp("");
  };

  const validateForm = () => {
    const newErrors = {};
    if (currentView === "signup" && registerStep === 1) {
      if (!formData.name.trim()) newErrors.name = "Name is required";
      if (!formData.email.trim()) newErrors.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Email is invalid";
      if (!formData.phone.trim()) newErrors.phone = "Phone is required";
      else if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = "Phone must be 10 digits";
    }
    if (currentView === "signup" && registerStep === 3) {
      if (!formData.password) newErrors.password = "Password is required";
      else if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    }
    if (currentView === "login") {
      if (!formData.email.trim()) newErrors.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Email is invalid";
      if (!formData.password) newErrors.password = "Password is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    setOtp(value.slice(0, 6));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      if (currentView === "login") {
        // Login as before
        const response = await fetch(`${apiUrl}/api/auth/student-login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email: formData.email, password: formData.password }),
        });
        const data = await response.json();
        if (response.ok) {
          if (data.token) localStorage.setItem("token", data.token);
          if (data.student && data.student.id) localStorage.setItem("studentId", data.student.id);
          setMessage({ type: "success", text: "Login successful! Redirecting..." });
          setTimeout(() => navigate("/dashboard"), 1000);
          if (onAuthSuccess) onAuthSuccess(data);
        } else {
          setMessage({ type: "error", text: data.message || "Something went wrong" });
        }
      } else if (currentView === "signup" && registerStep === 1) {
        // Step 1: initiate registration, send OTP
        const response = await fetch(`${apiUrl}/api/student/register/initiate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            referralCode: formData.referralCode
          })
        });
        const data = await response.json();
        if (response.ok) {
          setRegisterStep(2);
          setMessage({ type: "success", text: "OTP sent to your email/phone." });
        } else {
          console.log(data);
          setMessage({ type: "error", text: data?.message || data?.error || "Failed to send OTP." });
        }
      } else if (currentView === "signup" && registerStep === 2) {
        // Step 2: verify OTP
        const response = await fetch(`${apiUrl}/api/auth/register/check-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email,
            otp,
            type:'student',
          })
        });
        const data = await response.json(); console.log(data);
        if (response.ok && data.valid) {
          setRegisterStep(3);
          setMessage({ type: "success", text: "OTP verified! Set your password." });
        } else {
          setMessage({ type: "error", text: data.message || "OTP Invalid or expired " });
        }
      } else if (currentView === "signup" && registerStep === 3) {
        // Step 3: set password and complete registration
        const response = await fetch(`${apiUrl}/api/student/register/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            referralCode: formData.referralCode,
            password: formData.password
          })
        });
        const data = await response.json();
        if (response.ok) {
          setMessage({ type: "success", text: "Account created! Redirecting..." });
          setTimeout(() => navigate("/dashboard"), 1000);
          if (onAuthSuccess) onAuthSuccess(data);
        } else {
          setMessage({ type: "error", text: data?.message || data?.error ||"Failed to create account." });
        }
      }
    } catch {
      setMessage({ type: "error", text: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const isLogin = currentView === "login";
  const [heading, intro, submitLabel] = isLogin
    ? ["Student login", "Sign in with the email address on your account.", "Sign in"]
    : registerStep === 1
      ? ["Create your student account", "We'll send a one-time code to confirm it's you.", "Send code"]
      : registerStep === 2
        ? ["Enter your code", `We sent a 6-digit code to ${formData.email}.`, "Verify code"]
        : ["Set your password", "Use at least 6 characters.", "Create account"];

  return (
    <AuthLayout
      heading={heading}
      intro={intro}
      notice={notices.student}
      demo={{ email: "kishorirai02@gmail.com", password: "password123" }}
    >
      <form onSubmit={handleSubmit} noValidate>
        {!isLogin && registerStep === 1 && (
          <>
            <Field label="Full name" id="signup-name" name="name" autoComplete="name"
              value={formData.name} onChange={handleChange} error={errors.name} />
            <Field label="Email address" id="signup-email" name="email" type="email" autoComplete="email"
              value={formData.email} onChange={handleChange} error={errors.email} />
            <Field label="Phone number" id="signup-phone" name="phone" type="tel" autoComplete="tel-national"
              value={formData.phone} onChange={handleChange} error={errors.phone} />
            <Field label="Referral code (optional)" id="signup-referral" name="referralCode" autoComplete="off"
              value={formData.referralCode} onChange={handleChange} />
          </>
        )}
        {!isLogin && registerStep === 2 && (
          <Field label="6-digit code" id="otp" name="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
            value={otp} onChange={handleOtpChange} />
        )}
        {!isLogin && registerStep === 3 && (
          <Field label="Password" id="signup-password" name="password" type="password" autoComplete="new-password"
            value={formData.password} onChange={handleChange} error={errors.password} />
        )}
        {isLogin && (
          <>
            <Field label="Email address" id="auth-email" name="email" type="email" autoComplete="email"
              value={formData.email} onChange={handleChange} error={errors.email} />
            <Field label="Password" id="auth-password" name="password" type="password" autoComplete="current-password"
              value={formData.password} onChange={handleChange} error={errors.password} />
            <Link className="au-text au-right" to="/student/forgot-password">Forgot password?</Link>
          </>
        )}
        <Message type={message.type}>{message.text}</Message>
        <button type="submit" className="lp-btn lp-btn-pink" disabled={loading}>
          {loading ? "Please wait…" : submitLabel}
        </button>
      </form>
      <p className="au-foot">
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <button type="button" className="au-text" onClick={() => switchView(isLogin ? "signup" : "login")}>
          {isLogin ? "Sign up" : "Sign in"}
        </button>
      </p>
    </AuthLayout>
  );
};

export default AuthPage;
