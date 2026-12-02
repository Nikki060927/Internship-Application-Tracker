import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';
import Button from '../../components/Button';
import SearchFilterBar from '../../components/SearchFilterBar';
import ApplicationCard from '../../components/ApplicationCard';
import ApplicationFormModal from '../../components/ApplicationFormModal';
import { ConfirmModal } from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { PriorityBadge } from '../../components/Badge';
import { useStudentData } from '../../hooks/useStudentData';
import { useToast } from '../../hooks/useToast';
import { APPLICATION_STATUSES, PRIORITIES } from '../../services/studentService';
import { formatDate, normalizeUrl } from '../../utils/formatters';
import './ApplicationsPage.css';

const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };

export default function ApplicationsPage() {
  const {
    applications,
    createApplication,
    updateApplication,
    deleteApplication,
  } = useStudentData();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date_desc');
  const [viewMode, setViewMode] = useState('card');

  const [formOpen, setFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingApp(null);
      setFormOpen(true);
      setSearchParams({}, { replace: true });
    }
    const statusParam = searchParams.get('status');
    if (statusParam && APPLICATION_STATUSES.includes(statusParam)) {
      setStatusFilter(statusParam);
    }
  }, [searchParams, setSearchParams]);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications
      .filter((app) => {
        if (statusFilter !== 'All' && app.status !== statusFilter) return false;
        if (priorityFilter !== 'All' && app.priority !== priorityFilter)
          return false;
        if (!q) return true;
        return (
          app.companyName.toLowerCase().includes(q) ||
          app.role.toLowerCase().includes(q) ||
          (app.notes || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'date_desc') {
          return b.applicationDate.localeCompare(a.applicationDate);
        }
        if (sortBy === 'date_asc') {
          return a.applicationDate.localeCompare(b.applicationDate);
        }
        if (sortBy === 'priority_desc') {
          return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
        }
        if (sortBy === 'priority_asc') {
          return (PRIORITY_RANK[a.priority] || 0) - (PRIORITY_RANK[b.priority] || 0);
        }
        return 0;
      });
  }, [applications, searchQuery, statusFilter, priorityFilter, sortBy]);

  const handleSave = async (formData) => {
    try {
      if (editingApp) {
        await updateApplication(editingApp.id, formData);
        showToast(`Updated ${formData.companyName} application.`, 'success');
      } else {
        await createApplication(formData);
        showToast(`Added ${formData.companyName} to your tracker.`, 'success');
      }
      setFormOpen(false);
      setEditingApp(null);
    } catch (err) {
      showToast(err.message || 'Unable to save application.', 'error');
    }
  };

  const handleInlineStatusChange = async (appId, newStatus) => {
    try {
      await updateApplication(appId, { status: newStatus });
      showToast(`Application status updated to ${newStatus}.`, 'success');
    } catch (err) {
      showToast(err.message || 'Unable to update status.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingApp) return;
    try {
      await deleteApplication(deletingApp.id);
      showToast(`Deleted ${deletingApp.companyName} application.`, 'info');
      setDeletingApp(null);
    } catch (err) {
      showToast(err.message || 'Unable to delete application.', 'error');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Internship Applications</h1>
          <p>
            Showing {filteredApps.length} of {applications.length} tracked internship
            roles.
          </p>
        </div>

        <div className="page-header-actions">
          <Button
            icon={Plus}
            onClick={() => {
              setEditingApp(null);
              setFormOpen(true);
            }}
          >
            Add Application
          </Button>
        </div>
      </div>

      <SearchFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search company, role, or notes..."
        filters={[
          {
            key: 'status',
            label: 'Filter by status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: ['All', ...APPLICATION_STATUSES].map((s) => ({
              value: s,
              label: s === 'All' ? 'All Statuses' : s,
            })),
          },
          {
            key: 'priority',
            label: 'Filter by priority',
            value: priorityFilter,
            onChange: setPriorityFilter,
            options: ['All', ...PRIORITIES].map((p) => ({
              value: p,
              label: p === 'All' ? 'All Priorities' : `${p} Priority`,
            })),
          },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={[
          { value: 'date_desc', label: 'Sort: Newest Date' },
          { value: 'date_asc', label: 'Sort: Oldest Date' },
          { value: 'priority_desc', label: 'Sort: Priority (High to Low)' },
          { value: 'priority_asc', label: 'Sort: Priority (Low to High)' },
        ]}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {filteredApps.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={
            applications.length === 0
              ? 'No applications yet'
              : 'No matching applications found'
          }
          description={
            applications.length === 0
              ? 'Add your first internship application to start tracking recruitment rounds and deadlines.'
              : 'Try adjusting your search query or clearing your active status/priority filters.'
          }
          action={
            applications.length === 0 ? (
              <Button
                icon={Plus}
                onClick={() => {
                  setEditingApp(null);
                  setFormOpen(true);
                }}
              >
                Add First Application
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                  setPriorityFilter('All');
                }}
              >
                Reset Filters
              </Button>
            )
          }
        />
      ) : viewMode === 'card' ? (
        <div className="cards-grid">
          {filteredApps.map((app) => (
            <ApplicationCard
              key={app.id}
              application={app}
              statusOptions={APPLICATION_STATUSES}
              onStatusChange={handleInlineStatusChange}
              onEdit={(item) => {
                setEditingApp(item);
                setFormOpen(true);
              }}
              onDelete={(item) => setDeletingApp(item)}
            />
          ))}
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company &amp; Role</th>
                <th>Work Mode</th>
                <th>Stipend</th>
                <th>Applied Date</th>
                <th>Priority</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.map((app) => (
                <tr key={app.id}>
                  <td>
                    <div className="table-company-cell">
                      <Link
                        to={`/student/applications/${app.id}`}
                        className="table-role-link"
                      >
                        {app.role}
                      </Link>
                      <div className="table-company-sub">
                        <span>{app.companyName}</span>
                        {app.website && (
                          <a
                            href={normalizeUrl(app.website)}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${app.companyName} website`}
                          >
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>{app.workMode}</td>
                  <td>
                    {app.stipendType === 'Paid'
                      ? app.stipendAmount || 'Paid'
                      : 'Unpaid'}
                  </td>
                  <td>{formatDate(app.applicationDate)}</td>
                  <td>
                    <PriorityBadge priority={app.priority} compact />
                  </td>
                  <td>
                    <select
                      className="table-status-select"
                      value={app.status}
                      onChange={(e) =>
                        handleInlineStatusChange(app.id, e.target.value)
                      }
                      aria-label={`Status for ${app.companyName}`}
                    >
                      {APPLICATION_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="card-icon-btn"
                        onClick={() => {
                          setEditingApp(app);
                          setFormOpen(true);
                        }}
                        aria-label={`Edit ${app.companyName}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="card-icon-btn card-icon-btn-danger"
                        onClick={() => setDeletingApp(app)}
                        aria-label={`Delete ${app.companyName}`}
                      >
                        <Trash2 size={15} />
                      </button>
                      <Link
                        to={`/student/applications/${app.id}`}
                        className="app-card-view-link"
                      >
                        <span>View</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ApplicationFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingApp(null);
        }}
        onSave={handleSave}
        initialData={editingApp}
      />

      <ConfirmModal
        isOpen={Boolean(deletingApp)}
        onClose={() => setDeletingApp(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Application"
        message={
          deletingApp
            ? `Are you sure you want to delete your ${deletingApp.role} application at ${deletingApp.companyName}? All recorded recruitment timeline stages for this application will also be removed.`
            : ''
        }
        confirmLabel="Delete Application"
      />
    </div>
  );
}

