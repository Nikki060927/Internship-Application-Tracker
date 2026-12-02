import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
} from 'lucide-react';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import CalendarEventItem from '../../components/CalendarEventItem';
import { ConfirmModal, Modal } from '../../components/Modal';
import {
  FormField,
  TextAreaInput,
  TextInput,
} from '../../components/FormField';
import { useStudentData } from '../../hooks/useStudentData';
import { useToast } from '../../hooks/useToast';
import {
  formatDate,
  parseLocalDate,
  toISODateString,
} from '../../utils/formatters';
import './CalendarPage.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const LEGEND_ITEMS = [
  { type: 'interview', label: 'Interview' },
  { type: 'assessment', label: 'Assessment' },
  { type: 'deadline', label: 'Deadline' },
  { type: 'round', label: 'Recruitment Round' },
  { type: 'reminder', label: 'Personal Reminder' },
];

export default function CalendarPage() {
  const {
    applications,
    reminders,
    createReminder,
    updateReminder,
    deleteReminder,
  } = useStudentData();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week'
  const [cursorDate, setCursorDate] = useState(() => new Date(2026, 11, 1));
  const [selectedDateStr, setSelectedDateStr] = useState(() =>
    toISODateString(new Date())
  );

  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [deletingReminder, setDeletingReminder] = useState(null);
  const [reminderForm, setReminderForm] = useState({
    title: '',
    date: toISODateString(new Date()),
    time: '10:00',
    notes: '',
  });
  const [reminderErrors, setReminderErrors] = useState({});

  const allEvents = useMemo(() => {
    const events = [];

    applications.forEach((app) => {
      if (app.deadlineDate) {
        events.push({
          id: `dl_${app.id}`,
          date: app.deadlineDate,
          type: 'deadline',
          title: `${app.companyName} Deadline`,
          subtitle: app.role,
          notes: `Application / response cutoff (${app.status})`,
          appId: app.id,
        });
      }

      (app.timeline || []).forEach((stage) => {
        const mappedType = ['interview', 'assessment', 'deadline', 'round'].includes(
          stage.type
        )
          ? stage.type
          : 'round';
        events.push({
          id: `tl_${stage.id}`,
          date: stage.date,
          type: mappedType,
          title: stage.title,
          subtitle: `${app.companyName} — ${app.role}`,
          notes: stage.notes,
          appId: app.id,
        });
      });
    });

    reminders.forEach((rem) => {
      events.push({
        id: rem.id,
        date: rem.date,
        time: rem.time,
        type: 'reminder',
        title: rem.title,
        subtitle: 'Personal Reminder',
        notes: rem.notes,
        rawReminder: rem,
      });
    });

    return events;
  }, [applications, reminders]);

  const eventsByDate = useMemo(() => {
    const map = {};
    allEvents.forEach((ev) => {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [allEvents]);

  const calendarDays = useMemo(() => {
    if (viewMode === 'week') {
      const ref = parseLocalDate(selectedDateStr) || cursorDate;
      const startOfWeek = new Date(ref);
      startOfWeek.setDate(ref.getDate() - ref.getDay());
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        return { date: d, isCurrentMonth: true };
      });
    }

    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = firstDayOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return {
        date: d,
        isCurrentMonth: d.getMonth() === month,
      };
    });
  }, [cursorDate, selectedDateStr, viewMode]);

  const headerLabel = useMemo(() => {
    if (viewMode === 'week') {
      const first = calendarDays[0]?.date;
      const last = calendarDays[6]?.date;
      if (!first || !last) return '';
      return `${first.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })} – ${last.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })}`;
    }
    return cursorDate.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [calendarDays, cursorDate, viewMode]);

  const navigateCalendar = (direction) => {
    if (viewMode === 'week') {
      const ref = parseLocalDate(selectedDateStr) || cursorDate;
      const next = new Date(ref);
      next.setDate(ref.getDate() + direction * 7);
      setSelectedDateStr(toISODateString(next));
      setCursorDate(new Date(next.getFullYear(), next.getMonth(), 1));
    } else {
      setCursorDate(
        (prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1)
      );
    }
  };

  const goToday = () => {
    const today = new Date();
    setCursorDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDateStr(toISODateString(today));
  };

  const openAddReminder = (dateOverride) => {
    setEditingReminder(null);
    setReminderForm({
      title: '',
      date: dateOverride || selectedDateStr || toISODateString(new Date()),
      time: '10:00',
      notes: '',
    });
    setReminderErrors({});
    setReminderModalOpen(true);
  };

  const openEditReminder = (rem) => {
    setEditingReminder(rem);
    setReminderForm({
      title: rem.title,
      date: rem.date,
      time: rem.time || '10:00',
      notes: rem.notes || '',
    });
    setReminderErrors({});
    setReminderModalOpen(true);
  };

  const handleSaveReminder = async (e) => {
    e.preventDefault();
    const nextErr = {};
    if (!reminderForm.title.trim()) nextErr.title = 'Reminder title is required.';
    if (!reminderForm.date) nextErr.date = 'Date is required.';
    setReminderErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    try {
      if (editingReminder) {
        await updateReminder(editingReminder.id, reminderForm);
        showToast('Personal reminder updated.', 'success');
      } else {
        await createReminder(reminderForm);
        setSelectedDateStr(reminderForm.date);
        showToast('Personal reminder added.', 'success');
      }
      setReminderModalOpen(false);
      setEditingReminder(null);
    } catch (err) {
      showToast(err.message || 'Failed to save reminder.', 'error');
    }
  };

  const selectedDayEvents = eventsByDate[selectedDateStr] || [];
  const todayStr = toISODateString(new Date());

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Recruitment Calendar</h1>
          <p>
            Track upcoming interviews, assessments, deadlines, and personal reminders.
          </p>
        </div>

        <div className="page-header-actions">
          <Button icon={Plus} onClick={() => openAddReminder()}>
            Add Reminder
          </Button>
        </div>
      </div>

      {/* Controls & Legend */}
      <div className="card card-compact calendar-toolbar">
        <div className="calendar-nav-group">
          <Button variant="outline" size="sm" onClick={goToday}>
            Today
          </Button>
          <div className="calendar-arrows">
            <button
              type="button"
              className="cal-arrow-btn"
              onClick={() => navigateCalendar(-1)}
              aria-label="Previous period"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="cal-arrow-btn"
              onClick={() => navigateCalendar(1)}
              aria-label="Next period"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <h2 className="calendar-current-label">{headerLabel}</h2>
        </div>

        <div className="calendar-mode-switch" role="group" aria-label="Calendar view">
          <button
            type="button"
            className={`cal-mode-btn ${viewMode === 'month' ? 'active' : ''}`}
            onClick={() => setViewMode('month')}
          >
            Monthly
          </button>
          <button
            type="button"
            className={`cal-mode-btn ${viewMode === 'week' ? 'active' : ''}`}
            onClick={() => setViewMode('week')}
          >
            Weekly
          </button>
        </div>
      </div>

      <div className="calendar-legend">
        {LEGEND_ITEMS.map((item) => (
          <span key={item.type} className="legend-item">
            <span className={`legend-dot legend-dot-${item.type}`} />
            <span>{item.label}</span>
          </span>
        ))}
      </div>

      {/* Main Calendar + Day Agenda Layout */}
      <div className="calendar-workspace">
        <div className="card calendar-grid-card">
          <div className="calendar-weekdays">
            {WEEKDAYS.map((day) => (
              <div key={day} className="calendar-weekday">
                {day}
              </div>
            ))}
          </div>

          <div
            className={`calendar-days-grid ${
              viewMode === 'week' ? 'calendar-week-grid' : ''
            }`}
          >
            {calendarDays.map(({ date, isCurrentMonth }) => {
              const iso = toISODateString(date);
              const dayEvents = eventsByDate[iso] || [];
              const isSelected = iso === selectedDateStr;
              const isToday = iso === todayStr;

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDateStr(iso)}
                  className={`calendar-day-cell ${
                    !isCurrentMonth ? 'other-month' : ''
                  } ${isSelected ? 'selected-day' : ''} ${
                    isToday ? 'today-day' : ''
                  }`}
                >
                  <div className="calendar-day-number-row">
                    <span className="calendar-day-num">{date.getDate()}</span>
                    {dayEvents.length > 0 && (
                      <span className="calendar-day-count">{dayEvents.length}</span>
                    )}
                  </div>

                  <div className="calendar-cell-events">
                    {dayEvents.slice(0, viewMode === 'week' ? 4 : 2).map((ev) => (
                      <span
                        key={ev.id}
                        className={`cal-pill cal-pill-${ev.type}`}
                        title={ev.title}
                      >
                        {ev.title}
                      </span>
                    ))}
                    {dayEvents.length > (viewMode === 'week' ? 4 : 2) && (
                      <span className="cal-more-label">
                        +{dayEvents.length - (viewMode === 'week' ? 4 : 2)} more
                      </span>
                    )}
                  </div>

                  {/* Mobile compact dots */}
                  {dayEvents.length > 0 && (
                    <div className="calendar-mobile-dots">
                      {dayEvents.slice(0, 4).map((ev) => (
                        <span
                          key={ev.id}
                          className={`legend-dot legend-dot-${ev.type}`}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Agenda */}
        <aside className="card calendar-agenda-panel">
          <div className="card-header">
            <div>
              <h2 className="card-title">{formatDate(selectedDateStr)}</h2>
              <p className="card-subtitle">
                {selectedDayEvents.length} scheduled item
                {selectedDayEvents.length === 1 ? '' : 's'}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={Plus}
              onClick={() => openAddReminder(selectedDateStr)}
            >
              Reminder
            </Button>
          </div>

          {selectedDayEvents.length === 0 ? (
            <EmptyState
              compact
              icon={CalendarIcon}
              title="No events on this date"
              description="Select another highlighted day or add a personal reminder for this date."
            />
          ) : (
            <div className="agenda-events-list">
              {selectedDayEvents.map((ev) => (
                <CalendarEventItem
                  key={ev.id}
                  event={ev}
                  onEditReminder={openEditReminder}
                  onDeleteReminder={(rem) => setDeletingReminder(rem)}
                />
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* Add / Edit Personal Reminder Modal */}
      <Modal
        isOpen={reminderModalOpen}
        onClose={() => {
          setReminderModalOpen(false);
          setEditingReminder(null);
        }}
        title={editingReminder ? 'Edit Personal Reminder' : 'Add Personal Reminder'}
        subtitle="Schedule interview prep, follow-ups, or resume updates."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setReminderModalOpen(false);
                setEditingReminder(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" form="reminder-form">
              {editingReminder ? 'Save Reminder' : 'Add Reminder'}
            </Button>
          </>
        }
      >
        <form
          id="reminder-form"
          className="app-modal-form"
          onSubmit={handleSaveReminder}
          noValidate
        >
          <FormField
            label="Reminder Title"
            htmlFor="rem-title"
            required
            error={reminderErrors.title}
          >
            <TextInput
              id="rem-title"
              value={reminderForm.title}
              onChange={(e) =>
                setReminderForm({ ...reminderForm, title: e.target.value })
              }
              placeholder="e.g., Follow up with Stripe recruiter"
              hasError={Boolean(reminderErrors.title)}
            />
          </FormField>

          <div className="form-grid-2">
            <FormField
              label="Date"
              htmlFor="rem-date"
              required
              error={reminderErrors.date}
            >
              <TextInput
                id="rem-date"
                type="date"
                value={reminderForm.date}
                onChange={(e) =>
                  setReminderForm({ ...reminderForm, date: e.target.value })
                }
                hasError={Boolean(reminderErrors.date)}
              />
            </FormField>

            <FormField label="Time" htmlFor="rem-time">
              <TextInput
                id="rem-time"
                type="time"
                value={reminderForm.time}
                onChange={(e) =>
                  setReminderForm({ ...reminderForm, time: e.target.value })
                }
              />
            </FormField>
          </div>

          <FormField label="Notes" htmlFor="rem-notes">
            <TextAreaInput
              id="rem-notes"
              value={reminderForm.notes}
              onChange={(e) =>
                setReminderForm({ ...reminderForm, notes: e.target.value })
              }
              placeholder="Checklist or prep links..."
              rows={3}
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingReminder)}
        onClose={() => setDeletingReminder(null)}
        onConfirm={() => {
          if (deletingReminder) {
            deleteReminder(deletingReminder.id);
            showToast('Personal reminder removed.', 'info');
            setDeletingReminder(null);
          }
        }}
        title="Delete Reminder"
        message={
          deletingReminder
            ? `Remove personal reminder "${deletingReminder.title}"?`
            : ''
        }
        confirmLabel="Delete Reminder"
      />
    </div>
  );
}

