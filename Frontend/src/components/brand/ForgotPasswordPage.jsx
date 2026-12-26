import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import AuthLayout, { Field, Message, notices } from './AuthLayout';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/* role: "student" | "college" | "company" */
const ForgotPasswordPage = ({ role }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await axios.post(`${apiUrl}/api/auth/${role}/forgot-password`, { email });
      if (response.data.error) {
        setError(response.data.error);
      } else if (response.data.message) {
        setMessage(response.data.message);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while processing your request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      heading="Forgot your password?"
      intro={`Enter the email address on your ${role} account and we'll send you a reset link.`}
      notice={notices[role]}
    >
      <form onSubmit={handleSubmit}>
        <Field
          label="Email address" id="email" name="email" type="email" required autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)}
        />
        <Message type="success">{message}</Message>
        <Message type="error">{error}</Message>
        <button type="submit" className="lp-btn lp-btn-pink" disabled={loading}>
          {loading ? 'Sending reset link…' : 'Send reset link'}
        </button>
      </form>
      <p className="au-foot"><Link className="au-text" to={`/${role}-login`}>Back to {role} login</Link></p>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
