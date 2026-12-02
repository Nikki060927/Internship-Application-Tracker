import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, AlertCircle } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { FormField, TextInput } from '../../components/FormField';
import Button from '../../components/Button';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import './AuthPages.css';

export default function StudentLoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.identifier.trim()) {
      nextErrors.identifier = 'Username or email is required.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login({
        identifier: form.identifier,
        password: form.password,
        expectedRole: 'student',
      });
      showToast('Signed in to Student Workspace.', 'success');
      navigate('/student/dashboard');
    } catch (err) {
      setServerError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setForm({ identifier: 'student', password: 'student' });
    setErrors({});
    setServerError('');
  };

  return (
    <AuthLayout badge="Student Portal">
      <div className="auth-header">
        <h2>Student Sign In</h2>
        <p>Access your private internship pipeline, timeline, and document vault.</p>
      </div>

      {serverError && (
        <div className="auth-alert auth-alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{serverError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <FormField
          label="Username or Email"
          htmlFor="login-identifier"
          required
          error={errors.identifier}
        >
          <TextInput
            id="login-identifier"
            name="identifier"
            type="text"
            icon={User}
            value={form.identifier}
            onChange={(e) => setForm({ ...form, identifier: e.target.value })}
            placeholder="student"
            hasError={Boolean(errors.identifier)}
            autoComplete="username"
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="login-password"
          required
          error={errors.password}
        >
          <TextInput
            id="login-password"
            name="password"
            type="password"
            icon={Lock}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Enter password"
            hasError={Boolean(errors.password)}
            autoComplete="current-password"
          />
        </FormField>

        <div className="auth-row-between">
          <span className="text-xs text-muted">Private student workspace</span>
          <Link to="/forgot-password" className="auth-link">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth loading={submitting} size="lg">
          Sign In to Workspace
        </Button>
      </form>

      <div className="auth-divider">Student Credentials</div>

      <div className="auth-demo-box">
        <div className="auth-demo-meta">
          <strong>Student Portal Access</strong>
          <span>Username: student &middot; Password: student</span>
        </div>
        <Button variant="outline" size="sm" onClick={fillDemoCredentials}>
          Fill Credentials
        </Button>
      </div>

      <div className="auth-footer-links">
        <div>
          New to InternTrack? <Link to="/register">Create a student account</Link>
        </div>
      </div>
    </AuthLayout>
  );
}
