import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import Button from '../../components/Button';
import { AccountStatusBadge } from '../../components/Badge';
import ProfilePuzzles from '../../components/ProfilePuzzles';
import {
  FormField,
  SelectInput,
  TextAreaInput,
  TextInput,
} from '../../components/FormField';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';
import './ProfilePage.css';

export default function StudentProfilePage() {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    university: user?.university || '',
    major: user?.major || '',
    graduationYear: user?.graduationYear || '2027',
    gpa: user?.gpa || '',
    location: user?.location || '',
    bio: user?.bio || '',
  });
  const [profileErrors, setProfileErrors] = useState({});

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwErrors, setPwErrors] = useState({});
  const [pwServerError, setPwServerError] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!profileForm.name.trim()) errs.name = 'Account label is required.';
    if (!profileForm.university.trim()) errs.university = 'University is required.';
    if (!profileForm.major.trim()) errs.major = 'Major is required.';
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      await updateProfile(profileForm);
      showToast('Profile details updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Unable to update profile.', 'error');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwServerError('');
    const errs = {};
    if (!pwForm.currentPassword) {
      errs.currentPassword = 'Enter your current password.';
    }
    if (!pwForm.newPassword) {
      errs.newPassword = 'Enter a new password.';
    } else if (pwForm.newPassword.length < 6) {
      errs.newPassword = 'New password must be at least 6 characters.';
    }
    if (pwForm.confirmPassword !== pwForm.newPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    setPwErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      await changePassword(pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      setPwServerError(err.message || 'Could not update password.');
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully.', 'info');
    navigate('/login');
  };

  return (
    <div className="page-container">
      {/* Profile Summary Header */}
      <section className="card profile-hero-card">
        <div className="profile-hero-left">
          <div className="profile-hero-avatar" aria-hidden="true">
            ST
          </div>
          <div>
            <div className="profile-hero-title-row">
              <h1>{user?.name || 'Student Account'}</h1>
              <AccountStatusBadge status={user?.status || 'Active'} />
            </div>
            <p className="profile-hero-sub">
              {user?.university} &middot; {user?.major} &middot; Class of{' '}
              {user?.graduationYear}
            </p>
          </div>
        </div>

        <div className="profile-hero-actions">
          <Button variant="danger-outline" icon={LogOut} onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </section>

      {/* LinkedIn-style Daily Career Puzzles — directly visible on Profile */}
      <ProfilePuzzles />

      {/* Academic Details & Account / Password Grid */}
      <div className="profile-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Academic &amp; Contact Details</h2>
              <p className="card-subtitle">Simple, editable student details</p>
            </div>
          </div>

          <form className="profile-form" onSubmit={handleProfileSave} noValidate>
            <div className="form-grid-2">
              <FormField
                label="Account Label"
                htmlFor="prof-name"
                required
                error={profileErrors.name}
              >
                <TextInput
                  id="prof-name"
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, name: e.target.value })
                  }
                  hasError={Boolean(profileErrors.name)}
                />
              </FormField>

              <FormField label="Phone Number" htmlFor="prof-phone">
                <TextInput
                  id="prof-phone"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                  placeholder="+1 (555) 000-0000"
                />
              </FormField>
            </div>

            <div className="form-grid-2">
              <FormField
                label="University"
                htmlFor="prof-university"
                required
                error={profileErrors.university}
              >
                <TextInput
                  id="prof-university"
                  value={profileForm.university}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, university: e.target.value })
                  }
                  hasError={Boolean(profileErrors.university)}
                />
              </FormField>

              <FormField
                label="Major / Program"
                htmlFor="prof-major"
                required
                error={profileErrors.major}
              >
                <TextInput
                  id="prof-major"
                  value={profileForm.major}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, major: e.target.value })
                  }
                  hasError={Boolean(profileErrors.major)}
                />
              </FormField>
            </div>

            <div className="form-grid-3">
              <FormField label="Graduation Year" htmlFor="prof-grad">
                <SelectInput
                  id="prof-grad"
                  value={profileForm.graduationYear}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      graduationYear: e.target.value,
                    })
                  }
                  options={['2026', '2027', '2028', '2029', '2030']}
                />
              </FormField>

              <FormField label="Current GPA" htmlFor="prof-gpa">
                <TextInput
                  id="prof-gpa"
                  value={profileForm.gpa}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, gpa: e.target.value })
                  }
                  placeholder="3.85"
                />
              </FormField>

              <FormField label="Preferred Location" htmlFor="prof-loc">
                <TextInput
                  id="prof-loc"
                  value={profileForm.location}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, location: e.target.value })
                  }
                  placeholder="San Francisco, CA"
                />
              </FormField>
            </div>

            <FormField label="Career Focus" htmlFor="prof-bio">
              <TextAreaInput
                id="prof-bio"
                value={profileForm.bio}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, bio: e.target.value })
                }
                rows={3}
              />
            </FormField>

            <div className="profile-form-actions">
              <Button type="submit" icon={Save}>
                Save Changes
              </Button>
            </div>
          </form>
        </section>

        <div className="profile-side-col">
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Account Summary</h2>
                <p className="card-subtitle">Verified workspace status</p>
              </div>
              <ShieldCheck size={19} color="#047857" aria-hidden="true" />
            </div>

            <dl className="account-info-list">
              <div>
                <dt>Username</dt>
                <dd>{user?.username || 'student'}</dd>
              </div>
              <div>
                <dt>Email Address</dt>
                <dd>{user?.email}</dd>
              </div>
              <div>
                <dt>Account Role</dt>
                <dd style={{ textTransform: 'capitalize' }}>{user?.role}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <AccountStatusBadge status={user?.status || 'Active'} />
                </dd>
              </div>
              <div>
                <dt>Member Since</dt>
                <dd>{formatDate(user?.createdAt)}</dd>
              </div>
              <div>
                <dt>Last Sign-In</dt>
                <dd>{formatDate(user?.lastLoginAt)}</dd>
              </div>
            </dl>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Change Password</h2>
                <p className="card-subtitle">Keep your student account protected</p>
              </div>
              <KeyRound size={18} color="#4F46E5" aria-hidden="true" />
            </div>

            {pwServerError && (
              <div className="auth-alert auth-alert-error" role="alert">
                <span>{pwServerError}</span>
              </div>
            )}

            <form className="profile-form" onSubmit={handlePasswordSubmit} noValidate>
              <FormField
                label="Current Password"
                htmlFor="pw-current"
                required
                error={pwErrors.currentPassword}
              >
                <TextInput
                  id="pw-current"
                  type="password"
                  value={pwForm.currentPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, currentPassword: e.target.value })
                  }
                  hasError={Boolean(pwErrors.currentPassword)}
                />
              </FormField>

              <FormField
                label="New Password"
                htmlFor="pw-new"
                required
                error={pwErrors.newPassword}
              >
                <TextInput
                  id="pw-new"
                  type="password"
                  value={pwForm.newPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, newPassword: e.target.value })
                  }
                  hasError={Boolean(pwErrors.newPassword)}
                />
              </FormField>

              <FormField
                label="Confirm New Password"
                htmlFor="pw-confirm"
                required
                error={pwErrors.confirmPassword}
              >
                <TextInput
                  id="pw-confirm"
                  type="password"
                  value={pwForm.confirmPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, confirmPassword: e.target.value })
                  }
                  hasError={Boolean(pwErrors.confirmPassword)}
                />
              </FormField>

              <Button type="submit" variant="secondary" fullWidth>
                Update Password
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
