import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import AuthLayout, { Field, Message, notices } from './AuthLayout';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/* role: "student" | "college" | "company" */
const ResetPasswordPage = ({ role }) => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await axios.post(`${apiUrl}/api/auth/${role}/reset-password/${token}`, { password });
      setMessage(response.data.message);
      setTimeout(() => setMessage('Redirecting to login page...'), 1500);
      setTimeout(() => navigate(`/${role}-login`), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password. The link may be invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      heading="Set a new password"
      intro={`This replaces the password on your ${role} account. Use at least 6 characters.`}
      notice={notices[role]}
    >
      <form onSubmit={handleSubmit}>
        <Field
          label="New password" id="password" name="password" type="password" required autoComplete="new-password"
          value={password} onChange={(e) => setPassword(e.target.value)}
        />
        <Field
          label="Confirm new password" id="confirmPassword" name="confirmPassword" type="password" required autoComplete="new-password"
          value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <Message type="success">{message}</Message>
        <Message type="error">{error}</Message>
        <button type="submit" className="lp-btn lp-btn-pink" disabled={loading}>
          {loading ? 'Saving password…' : 'Save new password'}
        </button>
      </form>
      <p className="au-foot"><Link className="au-text" to={`/${role}-login`}>Back to {role} login</Link></p>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
