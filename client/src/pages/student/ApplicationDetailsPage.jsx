import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Wallet,
  CheckCircle2,
  Clock,
  CircleDot,
  Download,
} from 'lucide-react';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import { PriorityBadge, StatusBadge } from '../../components/Badge';
import ApplicationFormModal from '../../components/ApplicationFormModal';
import { ConfirmModal, Modal } from '../../components/Modal';
import {
  FormField,
  SelectInput,
  TextAreaInput,
  TextInput,
} from '../../components/FormField';
import { useStudentData } from '../../hooks/useStudentData';
import { useToast } from '../../hooks/useToast';
import { APPLICATION_STATUSES } from '../../services/studentService';
import {
  formatDate,
  formatFileSize,
  normalizeUrl,
  toISODateString,
} from '../../utils/formatters';
import { downloadViewableDocument } from '../../utils/fileGenerators';
import './ApplicationDetailsPage.css';

const STAGE_STATUS_OPTIONS = ['Completed', 'Scheduled', 'Pending'];
const STAGE_TYPE_OPTIONS = [
  { value: 'round', label: 'Recruitment Round' },
  { value: 'assessment', label: 'Aptitude / Assessment' },
  { value: 'interview', label: 'Interview' },
  { value: 'deadline', label: 'Deadline' },
];

const EMPTY_STAGE = {
  title: '',
  date: toISODateString(new Date()),
  type: 'interview',
  status: 'Scheduled',
  notes: '',
};

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    applications,
    updateApplication,
    deleteApplication,
    addTimelineStage,
    updateTimelineStage,
    deleteTimelineStage,
  } = useStudentData();
  const { showToast } = useToast();

  const application = applications.find((a) => a.id === id);

  const [editAppOpen, setEditAppOpen] = useState(false);
  const [deleteAppConfirm, setDeleteAppConfirm] = useState(false);

  const [stageModalOpen, setStageModalOpen] = useState(false);
  const [editingStage, setEditingStage] = useState(null);
  const [stageForm, setStageForm] = useState(EMPTY_STAGE);
  const [stageErrors, setStageErrors] = useState({});
  const [deletingStage, setDeletingStage] = useState(null);

  if (!application) {
    return (
      <div className="page-container">
        <div>
          <Link to="/student/applications" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Applications</span>
          </Link>
        </div>
        <EmptyState
          title="Application not found"
          description="This internship application may have been deleted or does not exist in your workspace."
          action={
            <Button onClick={() => navigate('/student/applications')}>
              Go to Applications
            </Button>
          }
        />
      </div>
    );
  }

  const openAddStage = () => {
    setEditingStage(null);
    setStageForm({ ...EMPTY_STAGE, date: toISODateString(new Date()) });
    setStageErrors({});
    setStageModalOpen(true);
  };

  const openEditStage = (stage) => {
    setEditingStage(stage);
    setStageForm({
      title: stage.title,
      date: stage.date,
      type: stage.type || 'round',
      status: stage.status || 'Scheduled',
      notes: stage.notes || '',
    });
    setStageErrors({});
    setStageModalOpen(true);
  };

  const handleSaveStage = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!stageForm.title.trim()) nextErrors.title = 'Stage title is required.';
    if (!stageForm.date) nextErrors.date = 'Stage date is required.';
    setStageErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      if (editingStage) {
        await updateTimelineStage(application.id, editingStage.id, stageForm);
        showToast(`Updated "${stageForm.title}" stage.`, 'success');
      } else {
        await addTimelineStage(application.id, stageForm);
        showToast(`Added "${stageForm.title}" to recruitment timeline.`, 'success');
      }
      setStageModalOpen(false);
      setEditingStage(null);
    } catch (err) {
      showToast(err.message || 'Failed to save timeline stage.', 'error');
    }
  };

  const handleDownloadAttachment = async () => {
    if (!application.jdAttachment) return;
    await downloadViewableDocument({
      title: `${application.companyName} - ${application.role}`,
      category: 'Job Description',
      fileName: application.jdAttachment.name,
      fileType: 'PDF',
      uploadedAt: application.jdAttachment.uploadedAt,
      fileDataUrl: application.jdAttachment.fileDataUrl,
      previewContent: `Role: ${application.role}\nCompany: ${application.companyName}\nWork Mode: ${application.workMode}\nStipend: ${
        application.stipendType === 'Paid'
          ? application.stipendAmount || 'Paid'
          : 'Unpaid'
      }\n\nNotes:\n${application.notes || 'None'}`,
    });
    showToast(`Downloaded ${application.jdAttachment.name}.`, 'info');
  };

  const renderStageIcon = (status) => {
    if (status === 'Completed') {
      return <CheckCircle2 size={18} className="tl-icon-completed" />;
    }
    if (status === 'Scheduled') {
      return <Clock size={18} className="tl-icon-scheduled" />;
    }
    return <CircleDot size={18} className="tl-icon-pending" />;
  };

  return (
    <div className="page-container">
      <div className="details-top-nav">
        <Link to="/student/applications" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Applications</span>
        </Link>

        <div className="details-top-actions">
          <Button
            variant="outline"
            icon={Pencil}
            onClick={() => setEditAppOpen(true)}
          >
            Edit Application
          </Button>
          <Button
            variant="danger-outline"
            icon={Trash2}
            onClick={() => setDeleteAppConfirm(true)}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Hero Summary Card */}
      <section className="card details-hero">
        <div className="details-hero-main">
          <div className="details-company-avatar" aria-hidden="true">
            {application.companyName.slice(0, 2).toUpperCase()}
          </div>
          <div className="details-title-block">
            <div className="details-badges-row">
              <StatusBadge status={application.status} />
              <PriorityBadge priority={application.priority} />
            </div>
            <h1>{application.role}</h1>
            <div className="details-company-line">
              <Building2 size={16} />
              <span>{application.companyName}</span>
            </div>
          </div>
        </div>

        <div className="details-status-control">
          <label htmlFor="detail-status-select" className="text-xs font-semibold text-muted">
            Current Status
          </label>
          <SelectInput
            id="detail-status-select"
            value={application.status}
            onChange={(e) => {
              updateApplication(application.id, { status: e.target.value });
              showToast(`Status changed to ${e.target.value}.`, 'success');
            }}
            options={APPLICATION_STATUSES}
          />
        </div>
      </section>

      {/* Main 2-column content: Info & Notes on left, Recruitment Timeline on right */}
      <div className="details-grid">
        <div className="details-left-col">
          <section className="card">
            <h2 className="card-title">Role &amp; Application Metadata</h2>
            <dl className="details-meta-list">
              <div className="details-meta-item">
                <dt>
                  <Calendar size={15} /> Application Date
                </dt>
                <dd>{formatDate(application.applicationDate)}</dd>
              </div>
              <div className="details-meta-item">
                <dt>
                  <Calendar size={15} /> Response / Deadline
                </dt>
                <dd>
                  {application.deadlineDate
                    ? formatDate(application.deadlineDate)
                    : 'Not specified'}
                </dd>
              </div>
              <div className="details-meta-item">
                <dt>
                  <MapPin size={15} /> Work Mode
                </dt>
                <dd>{application.workMode}</dd>
              </div>
              <div className="details-meta-item">
                <dt>
                  <Wallet size={15} /> Stipend
                </dt>
                <dd>
                  {application.stipendType === 'Paid'
                    ? `${application.stipendAmount || 'Paid'}`
                    : 'Unpaid'}
                </dd>
              </div>
              <div className="details-meta-item">
                <dt>
                  <Globe size={15} /> Company Website
                </dt>
                <dd>
                  {application.website ? (
                    <a
                      href={normalizeUrl(application.website)}
                      target="_blank"
                      rel="noreferrer"
                      className="details-ext-link"
                    >
                      <span>{application.website}</span>
                      <ExternalLink size={13} />
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </dd>
              </div>
              <div className="details-meta-item">
                <dt>
                  <ExternalLink size={15} /> Application Portal
                </dt>
                <dd>
                  {application.applicationLink ? (
                    <a
                      href={normalizeUrl(application.applicationLink)}
                      target="_blank"
                      rel="noreferrer"
                      className="details-ext-link"
                    >
                      <span>Open Application Link</span>
                      <ExternalLink size={13} />
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <section className="card">
            <h2 className="card-title">Job Description Attachment</h2>
            <div style={{ marginTop: 14 }}>
              {application.jdAttachment ? (
                <div className="jd-file-card">
                  <div className="jd-file-meta">
                    <div className="jd-file-icon">
                      <FileText size={20} />
                    </div>
                    <div>
                      <strong>{application.jdAttachment.name}</strong>
                      <span>
                        {formatFileSize(application.jdAttachment.size)} &middot; Uploaded{' '}
                        {formatDate(application.jdAttachment.uploadedAt)}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Download}
                    onClick={handleDownloadAttachment}
                  >
                    Download
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted">
                  No job description PDF attached yet. Click &ldquo;Edit Application&rdquo;
                  to attach one.
                </p>
              )}
            </div>
          </section>

          <section className="card">
            <h2 className="card-title">Preparation Notes</h2>
            <p className="details-notes-body">
              {application.notes ||
                'No notes added yet. Keep track of interview topics, recruiter names, and referral details here.'}
            </p>
          </section>
        </div>

        {/* Recruitment Vertical Timeline */}
        <section className="card details-timeline-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recruitment Timeline</h2>
              <p className="card-subtitle">
                Track every step from submission to final offer
              </p>
            </div>
            <Button size="sm" icon={Plus} onClick={openAddStage}>
              Add Stage
            </Button>
          </div>

          {!application.timeline || application.timeline.length === 0 ? (
            <EmptyState
              compact
              title="No recruitment stages yet"
              description="Add rounds like Aptitude Test, Technical Interview, or HR Interview."
              action={
                <Button size="sm" icon={Plus} onClick={openAddStage}>
                  Add First Stage
                </Button>
              }
            />
          ) : (
            <ol className="vertical-timeline">
              {application.timeline.map((stage, idx) => (
                <li
                  key={stage.id}
                  className={`timeline-item timeline-status-${stage.status.toLowerCase()}`}
                >
                  <div className="timeline-marker">
                    <div className="timeline-node">{renderStageIcon(stage.status)}</div>
                    {idx < application.timeline.length - 1 && (
                      <div className="timeline-connector" />
                    )}
                  </div>

                  <div className="timeline-content">
                    <div className="timeline-content-top">
                      <div>
                        <span className="timeline-date">{formatDate(stage.date)}</span>
                        <h3 className="timeline-title">{stage.title}</h3>
                      </div>

                      <div className="timeline-right-controls">
                        <span
                          className={`timeline-pill timeline-pill-${stage.status.toLowerCase()}`}
                        >
                          {stage.status}
                        </span>
                        <button
                          type="button"
                          className="card-icon-btn"
                          onClick={() => openEditStage(stage)}
                          aria-label={`Edit ${stage.title}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="card-icon-btn card-icon-btn-danger"
                          onClick={() => setDeletingStage(stage)}
                          aria-label={`Remove ${stage.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {stage.notes && <p className="timeline-notes">{stage.notes}</p>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <ApplicationFormModal
        isOpen={editAppOpen}
        onClose={() => setEditAppOpen(false)}
        initialData={application}
        onSave={(updated) => {
          updateApplication(application.id, updated);
          showToast('Application details updated.', 'success');
          setEditAppOpen(false);
        }}
      />

      <ConfirmModal
        isOpen={deleteAppConfirm}
        onClose={() => setDeleteAppConfirm(false)}
        onConfirm={() => {
          deleteApplication(application.id);
          showToast(`Deleted ${application.companyName} application.`, 'info');
          navigate('/student/applications');
        }}
        title="Delete Application"
        message={`Delete ${application.role} at ${application.companyName}? This action cannot be undone.`}
        confirmLabel="Delete Application"
      />

      <Modal
        isOpen={stageModalOpen}
        onClose={() => {
          setStageModalOpen(false);
          setEditingStage(null);
        }}
        title={editingStage ? 'Edit Recruitment Stage' : 'Add Recruitment Stage'}
        subtitle="Record assessments, interviews, or milestone dates."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setStageModalOpen(false);
                setEditingStage(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" form="timeline-stage-form">
              {editingStage ? 'Save Stage' : 'Add Stage'}
            </Button>
          </>
        }
      >
        <form
          id="timeline-stage-form"
          className="app-modal-form"
          onSubmit={handleSaveStage}
          noValidate
        >
          <FormField
            label="Stage Name"
            htmlFor="stage-title"
            required
            error={stageErrors.title}
          >
            <TextInput
              id="stage-title"
              value={stageForm.title}
              onChange={(e) => setStageForm({ ...stageForm, title: e.target.value })}
              placeholder="e.g., Technical Interview Round 1"
              hasError={Boolean(stageErrors.title)}
            />
          </FormField>

          <FormField
            label="Stage Date"
            htmlFor="stage-date"
            required
            error={stageErrors.date}
          >
            <TextInput
              id="stage-date"
              type="date"
              value={stageForm.date}
              onChange={(e) => setStageForm({ ...stageForm, date: e.target.value })}
              hasError={Boolean(stageErrors.date)}
            />
          </FormField>

          <div className="form-grid-2">
            <FormField label="Event Category" htmlFor="stage-type">
              <SelectInput
                id="stage-type"
                value={stageForm.type}
                onChange={(e) => setStageForm({ ...stageForm, type: e.target.value })}
                options={STAGE_TYPE_OPTIONS}
              />
            </FormField>

            <FormField label="Stage Status" htmlFor="stage-status">
              <SelectInput
                id="stage-status"
                value={stageForm.status}
                onChange={(e) =>
                  setStageForm({ ...stageForm, status: e.target.value })
                }
                options={STAGE_STATUS_OPTIONS}
              />
            </FormField>
          </div>

          <FormField label="Stage Notes" htmlFor="stage-notes">
            <TextAreaInput
              id="stage-notes"
              value={stageForm.notes}
              onChange={(e) => setStageForm({ ...stageForm, notes: e.target.value })}
              placeholder="Interviewer names, topics covered, or meeting link notes..."
              rows={3}
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingStage)}
        onClose={() => setDeletingStage(null)}
        onConfirm={() => {
          if (deletingStage) {
            deleteTimelineStage(application.id, deletingStage.id);
            showToast(`Removed "${deletingStage.title}" stage.`, 'info');
            setDeletingStage(null);
          }
        }}
        title="Remove Timeline Stage"
        message={
          deletingStage
            ? `Remove "${deletingStage.title}" from the recruitment timeline?`
            : ''
        }
        confirmLabel="Remove Stage"
      />
    </div>
  );
}

