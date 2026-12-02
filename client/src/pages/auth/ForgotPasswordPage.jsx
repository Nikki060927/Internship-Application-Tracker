import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { FormField, TextInput } from '../../components/FormField';
import Button from '../../components/Button';
import { authService } from '../../services/authService';
import './AuthPages.css';

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');
  const [serverError, setServerError] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setServerError('');

    if (!identifier.trim()) {
      setError('Please enter your registered username or email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.requestPasswordReset(identifier);
      setSubmittedEmail(res.email);
    } catch (err) {
      setServerError(err.message || 'Unable to process request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      badge="Account Recovery"
      quote="It does not matter how slowly you go as long as you do not stop."
      author="Confucius"
    >
      <div className="auth-header">
        <h2>Reset Password</h2>
        <p>We will send a password recovery link to your registered account.</p>
      </div>

      {serverError && (
        <div className="auth-alert auth-alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{serverError}</span>
        </div>
      )}

      {submittedEmail ? (
        <div className="auth-alert auth-alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Reset link dispatched</strong>
            <div>
              If <strong>{submittedEmail}</strong> is registered, check your inbox for a
              password reset link (simulated in local preview mode).
            </div>
          </div>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <FormField
            label="Username or Registered Email"
            htmlFor="reset-identifier"
            required
            error={error}
          >
            <TextInput
              id="reset-identifier"
              type="text"
              icon={User}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="student or student@interntrack.edu"
              hasError={Boolean(error)}
            />
          </FormField>

          <Button type="submit" fullWidth loading={submitting} size="lg">
            Send Reset Instructions
          </Button>
        </form>
      )}

      <div className="auth-footer-links">
        <Link to="/login" className="auth-role-switch">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Student Sign In</span>
        </Link>
      </div>
    </AuthLayout>
  );
}
