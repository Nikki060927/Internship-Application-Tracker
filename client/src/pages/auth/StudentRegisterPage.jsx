import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, GraduationCap, BookOpen, AlertCircle } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { FormField, SelectInput, TextInput } from '../../components/FormField';
import Button from '../../components/Button';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { validateEmail } from '../../utils/formatters';
import './AuthPages.css';

export default function StudentRegisterPage() {
  const { registerStudent } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    university: '',
    major: '',
    graduationYear: '2027',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Account label is required.';
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!validateEmail(form.email)) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.university.trim()) next.university = 'University name is required.';
    if (!form.major.trim()) next.major = 'Major / degree program is required.';
    if (!form.password) {
      next.password = 'Password is required.';
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await registerStudent(form);
      showToast('Student account created.', 'success');
      navigate('/student/dashboard');
    } catch (err) {
      setServerError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      badge="Begin Your Climb"
      quote="Opportunities don't happen. You create them."
      author="Chris Grosser"
    >
      <div className="auth-header">
        <h2>Student Registration</h2>
        <p>Your applications and documents remain completely private to your account.</p>
      </div>

      {serverError && (
        <div className="auth-alert auth-alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{serverError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <FormField label="Account Label" htmlFor="reg-name" required error={errors.name}>
          <TextInput
            id="reg-name"
            icon={User}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Student 08"
            hasError={Boolean(errors.name)}
          />
        </FormField>

        <FormField label="University Email" htmlFor="reg-email" required error={errors.email}>
          <TextInput
            id="reg-email"
            type="email"
            icon={Mail}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="student08@university.edu"
            hasError={Boolean(errors.email)}
          />
        </FormField>

        <FormField label="University" htmlFor="reg-university" required error={errors.university}>
          <TextInput
            id="reg-university"
            icon={GraduationCap}
            value={form.university}
            onChange={(e) => setForm({ ...form, university: e.target.value })}
            placeholder="Pacific Institute of Technology"
            hasError={Boolean(errors.university)}
          />
        </FormField>

        <div className="form-grid-2">
          <FormField label="Major / Program" htmlFor="reg-major" required error={errors.major}>
            <TextInput
              id="reg-major"
              icon={BookOpen}
              value={form.major}
              onChange={(e) => setForm({ ...form, major: e.target.value })}
              placeholder="B.S. Computer Science"
              hasError={Boolean(errors.major)}
            />
          </FormField>

          <FormField label="Graduation Year" htmlFor="reg-grad">
            <SelectInput
              id="reg-grad"
              value={form.graduationYear}
              onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
              options={['2026', '2027', '2028', '2029', '2030']}
            />
          </FormField>
        </div>

        <div className="form-grid-2">
          <FormField label="Password" htmlFor="reg-password" required error={errors.password}>
            <TextInput
              id="reg-password"
              type="password"
              icon={Lock}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min. 6 characters"
              hasError={Boolean(errors.password)}
            />
          </FormField>

          <FormField
            label="Confirm Password"
            htmlFor="reg-confirm"
            required
            error={errors.confirmPassword}
          >
            <TextInput
              id="reg-confirm"
              type="password"
              icon={Lock}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Repeat password"
              hasError={Boolean(errors.confirmPassword)}
            />
          </FormField>
        </div>

        <Button type="submit" fullWidth loading={submitting} size="lg">
          Create Student Account
        </Button>
      </form>

      <div className="auth-footer-links">
        <div>
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </AuthLayout>
  );
}
