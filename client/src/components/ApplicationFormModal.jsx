import React, { useEffect, useState } from 'react';
import { UploadCloud, FileText, X } from 'lucide-react';
import { Modal } from './Modal';
import {
  FormField,
  SelectInput,
  TextAreaInput,
  TextInput,
} from './FormField';
import Button from './Button';
import {
  APPLICATION_STATUSES,
  PRIORITIES,
  WORK_MODES,
} from '../services/studentService';
import {
  formatFileSize,
  toISODateString,
  validateUrl,
} from '../utils/formatters';
import './ApplicationFormModal.css';

const EMPTY_FORM = {
  companyName: '',
  role: '',
  website: '',
  applicationLink: '',
  applicationDate: toISODateString(new Date()),
  deadlineDate: '',
  workMode: 'Remote',
  stipendType: 'Paid',
  stipendAmount: '',
  status: 'Applied',
  priority: 'Medium',
  notes: '',
  jdAttachment: null,
};

export default function ApplicationFormModal({
  isOpen,
  onClose,
  onSave,
  initialData = null,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        companyName: initialData.companyName || '',
        role: initialData.role || '',
        website: initialData.website || '',
        applicationLink: initialData.applicationLink || '',
        applicationDate:
          initialData.applicationDate || toISODateString(new Date()),
        deadlineDate: initialData.deadlineDate || '',
        workMode: initialData.workMode || 'Remote',
        stipendType: initialData.stipendType || 'Paid',
        stipendAmount: initialData.stipendAmount || '',
        status: initialData.status || 'Applied',
        priority: initialData.priority || 'Medium',
        notes: initialData.notes || '',
        jdAttachment: initialData.jdAttachment || null,
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        applicationDate: toISODateString(new Date()),
      });
    }
    setErrors({});
  }, [isOpen, initialData]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setErrors((prev) => ({
        ...prev,
        jdAttachment: 'Please upload a PDF file for the job description.',
      }));
      return;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next.jdAttachment;
      return next;
    });
    const reader = new FileReader();
    reader.onload = () => {
      const fileDataUrl = typeof reader.result === 'string' ? reader.result : '';
      setForm((prev) => ({
        ...prev,
        jdAttachment: {
          name: file.name,
          size: file.size,
          uploadedAt: toISODateString(new Date()),
          fileDataUrl,
        },
      }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.companyName.trim()) {
      next.companyName = 'Company name is required.';
    }
    if (!form.role.trim()) {
      next.role = 'Internship or job role is required.';
    }
    if (!form.applicationDate) {
      next.applicationDate = 'Application date is required.';
    }
    if (!validateUrl(form.website)) {
      next.website = 'Enter a valid company website URL.';
    }
    if (!validateUrl(form.applicationLink)) {
      next.applicationLink = 'Enter a valid application link URL.';
    }
    if (form.stipendType === 'Paid' && !form.stipendAmount.trim()) {
      next.stipendAmount = 'Please specify the stipend amount (e.g. $6,000/mo).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave(form);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Internship Application' : 'Add Internship Application'}
      subtitle="Track role details, compensation, priority, and job description."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="application-form">
            {initialData ? 'Save Changes' : 'Create Application'}
          </Button>
        </>
      }
    >
      <form id="application-form" className="app-modal-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid-2">
          <FormField
            label="Company Name"
            htmlFor="app-company"
            required
            error={errors.companyName}
          >
            <TextInput
              id="app-company"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="e.g., Stripe"
              hasError={Boolean(errors.companyName)}
            />
          </FormField>

          <FormField
            label="Internship / Job Role"
            htmlFor="app-role"
            required
            error={errors.role}
          >
            <TextInput
              id="app-role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              placeholder="e.g., Software Engineering Intern"
              hasError={Boolean(errors.role)}
            />
          </FormField>
        </div>

        <div className="form-grid-2">
          <FormField label="Company Website" htmlFor="app-website" error={errors.website}>
            <TextInput
              id="app-website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://company.com"
              hasError={Boolean(errors.website)}
            />
          </FormField>

          <FormField
            label="Application Link"
            htmlFor="app-link"
            error={errors.applicationLink}
          >
            <TextInput
              id="app-link"
              value={form.applicationLink}
              onChange={(e) => setForm({ ...form, applicationLink: e.target.value })}
              placeholder="https://company.com/careers/intern"
              hasError={Boolean(errors.applicationLink)}
            />
          </FormField>
        </div>

        <div className="form-grid-2">
          <FormField
            label="Application Date"
            htmlFor="app-date"
            required
            error={errors.applicationDate}
          >
            <TextInput
              id="app-date"
              type="date"
              value={form.applicationDate}
              onChange={(e) => setForm({ ...form, applicationDate: e.target.value })}
              hasError={Boolean(errors.applicationDate)}
            />
          </FormField>

          <FormField
            label="Response / Next Deadline"
            htmlFor="app-deadline"
            hint="Optional date shown in Dashboard & Calendar"
          >
            <TextInput
              id="app-deadline"
              type="date"
              value={form.deadlineDate}
              onChange={(e) => setForm({ ...form, deadlineDate: e.target.value })}
            />
          </FormField>
        </div>

        <div className="form-grid-2">
          <FormField label="Work Mode" htmlFor="app-work-mode">
            <SelectInput
              id="app-work-mode"
              value={form.workMode}
              onChange={(e) => setForm({ ...form, workMode: e.target.value })}
              options={WORK_MODES}
            />
          </FormField>

          <FormField label="Application Status" htmlFor="app-status">
            <SelectInput
              id="app-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={APPLICATION_STATUSES}
            />
          </FormField>
        </div>

        <div className="form-grid-3">
          <FormField label="Stipend Type" htmlFor="app-stipend-type">
            <SelectInput
              id="app-stipend-type"
              value={form.stipendType}
              onChange={(e) =>
                setForm({
                  ...form,
                  stipendType: e.target.value,
                  stipendAmount: e.target.value === 'Unpaid' ? '' : form.stipendAmount,
                })
              }
              options={['Paid', 'Unpaid']}
            />
          </FormField>

          <FormField
            label="Stipend Amount"
            htmlFor="app-stipend-amount"
            required={form.stipendType === 'Paid'}
            error={errors.stipendAmount}
          >
            <TextInput
              id="app-stipend-amount"
              value={form.stipendAmount}
              onChange={(e) => setForm({ ...form, stipendAmount: e.target.value })}
              placeholder={form.stipendType === 'Paid' ? '$7,500/mo' : 'Unpaid'}
              disabled={form.stipendType === 'Unpaid'}
              hasError={Boolean(errors.stipendAmount)}
            />
          </FormField>

          <FormField label="Priority" htmlFor="app-priority">
            <SelectInput
              id="app-priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              options={PRIORITIES}
            />
          </FormField>
        </div>

        <FormField label="Notes" htmlFor="app-notes">
          <TextAreaInput
            id="app-notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Key technical topics, recruiter contact, referral notes..."
            rows={3}
          />
        </FormField>

        <FormField
          label="Job Description PDF Attachment"
          htmlFor="app-jd-file"
          error={errors.jdAttachment}
        >
          {form.jdAttachment ? (
            <div className="jd-attached-box">
              <div className="jd-attached-info">
                <FileText size={18} className="jd-attached-icon" />
                <div>
                  <strong>{form.jdAttachment.name}</strong>
                  <span>{formatFileSize(form.jdAttachment.size)}</span>
                </div>
              </div>
              <button
                type="button"
                className="jd-remove-btn"
                onClick={() => setForm({ ...form, jdAttachment: null })}
                aria-label="Remove attachment"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <label htmlFor="app-jd-file" className="jd-upload-dropzone">
              <UploadCloud size={20} />
              <span>Attach Job Description PDF</span>
              <small>PDF format up to 10 MB</small>
              <input
                id="app-jd-file"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="sr-only-input"
              />
            </label>
          )}
        </FormField>
      </form>
    </Modal>
  );
}

