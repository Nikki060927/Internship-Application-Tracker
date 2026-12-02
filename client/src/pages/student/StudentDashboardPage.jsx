import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Clock,
  CalendarCheck,
  Award,
  Plus,
  ArrowRight,
  CalendarClock,
  Send,
  Hourglass,
  Mic,
  Puzzle,
  Calculator,
  Crown,
  Waypoints,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import StatCard from '../../components/StatCard';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useStudentData } from '../../hooks/useStudentData';
import {
  formatDate,
  formatRelativeDays,
  getDaysUntil,
} from '../../utils/formatters';
import './StudentDashboardPage.css';

const CHART_COLORS = {
  Applied: '#0369A1',
  'In Progress': '#B45309',
  Assessment: '#D97706',
  'Interview Scheduled': '#0D9488',
  'Yet to Hear': '#64748B',
  Selected: '#047857',
  Rejected: '#BE123C',
};

function TrackerBucketCard({
  title,
  subtitle,
  icon: Icon,
  tone,
  items,
  emptyTitle,
  emptyDesc,
  filterStatusLink,
}) {
  return (
    <section className={`card tracker-bucket-card tracker-bucket-${tone}`}>
      <div className="tracker-bucket-header">
        <div className="tracker-bucket-title-group">
          <div className={`tracker-bucket-icon bucket-icon-${tone}`}>
            <Icon size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="card-title">{title}</h2>
            <p className="card-subtitle">{subtitle}</p>
          </div>
        </div>
        <span className="tracker-count-pill">{items.length}</span>
      </div>

      <div className="tracker-bucket-body">
        {items.length === 0 ? (
          <EmptyState compact title={emptyTitle} description={emptyDesc} />
        ) : (
          <ul className="dashboard-list">
            {items.map((app) => (
              <li key={app.id} className="dashboard-list-item tracker-list-item">
                <div className="dashboard-list-body">
                  <Link
                    to={`/student/applications/${app.id}`}
                    className="dashboard-item-title"
                  >
                    {app.companyName} &mdash; {app.role}
                  </Link>
                  <div className="dashboard-item-sub">
                    <span>{app.workMode}</span>
                    <span>&middot;</span>
                    <span>Applied {formatDate(app.applicationDate)}</span>
                    {app.deadlineDate && (
                      <>
                        <span>&middot;</span>
                        <span className="highlight-rel">
                          {formatRelativeDays(app.deadlineDate)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="tracker-item-badges">
                  <PriorityBadge priority={app.priority} compact />
                  <StatusBadge status={app.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="tracker-bucket-footer">
        <Link to={filterStatusLink} className="section-link">
          <span>Open in Applications</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { applications, reminders, mockSessions } = useStudentData();
  const navigate = useNavigate();

  const appliedApps = useMemo(
    () =>
      applications
        .filter((a) => a.status === 'Applied')
        .sort((a, b) => b.applicationDate.localeCompare(a.applicationDate)),
    [applications]
  );

  const pendingApps = useMemo(
    () =>
      applications
        .filter((a) =>
          ['In Progress', 'Assessment', 'Interview Scheduled'].includes(a.status)
        )
        .sort((a, b) => b.applicationDate.localeCompare(a.applicationDate)),
    [applications]
  );

  const yetToHearApps = useMemo(
    () =>
      applications
        .filter((a) => a.status === 'Yet to Hear')
        .sort((a, b) => b.applicationDate.localeCompare(a.applicationDate)),
    [applications]
  );

  const stats = useMemo(() => {
    const total = applications.length;
    const inProgress = pendingApps.length;
    const interviews = applications.filter(
      (a) => a.status === 'Interview Scheduled'
    ).length;
    const selected = applications.filter((a) => a.status === 'Selected').length;
    return { total, inProgress, interviews, selected };
  }, [applications, pendingApps]);

  const chartData = useMemo(() => {
    const statuses = [
      'Applied',
      'In Progress',
      'Assessment',
      'Interview Scheduled',
      'Yet to Hear',
      'Selected',
      'Rejected',
    ];
    return statuses.map((status) => ({
      name:
        status === 'Interview Scheduled'
          ? 'Interview'
          : status === 'Yet to Hear'
          ? 'Yet to Hear'
          : status,
      fullStatus: status,
      count: applications.filter((a) => a.status === status).length,
    }));
  }, [applications]);

  const upcomingEvents = useMemo(() => {
    const events = [];
    applications.forEach((app) => {
      (app.timeline || []).forEach((stage) => {
        const diff = getDaysUntil(stage.date);
        if (
          diff !== null &&
          diff >= 0 &&
          (stage.status === 'Scheduled' || stage.status === 'Pending')
        ) {
          events.push({
            id: stage.id,
            appId: app.id,
            companyName: app.companyName,
            role: app.role,
            title: stage.title,
            date: stage.date,
            source: 'recruitment',
          });
        }
      });
    });

    reminders.forEach((rem) => {
      const diff = getDaysUntil(rem.date);
      if (diff !== null && diff >= 0) {
        events.push({
          id: rem.id,
          companyName: 'Personal Reminder',
          title: rem.title,
          date: rem.date,
          source: 'reminder',
        });
      }
    });

    return events.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  }, [applications, reminders]);

  return (
    <div className="page-container">
      {/* Application Tracker Hero */}
      <section className="welcome-banner">
        <div className="welcome-banner-text">
          <span className="welcome-pill">
            {user?.university || 'InternTrack Workspace'} &middot; Class of{' '}
            {user?.graduationYear || '2027'}
          </span>
          <h1>Application Tracker Dashboard</h1>
          <p>
            <strong>{appliedApps.length}</strong> applied &middot;{' '}
            <strong>{pendingApps.length}</strong> pending rounds &middot;{' '}
            <strong>{yetToHearApps.length}</strong> yet to hear &middot;{' '}
            <strong>{mockSessions.length}</strong> mock interviews practiced.
          </p>
        </div>

        <div className="welcome-banner-actions">
          <Button
            variant="outline"
            icon={Mic}
            onClick={() => navigate('/student/mock-interviews')}
          >
            Practice Mock Interview
          </Button>
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => navigate('/student/applications?new=1')}
          >
            Add Application
          </Button>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="stats-grid" aria-label="Application overview metrics">
        <StatCard
          label="Total Applications"
          value={stats.total}
          subtext="Tracked across all cycles"
          icon={Briefcase}
          tone="coffee"
          onClick={() => navigate('/student/applications')}
        />
        <StatCard
          label="Pending Applications"
          value={stats.inProgress}
          subtext="Assessments & active stages"
          icon={Clock}
          tone="warning"
          onClick={() => navigate('/student/applications')}
        />
        <StatCard
          label="Interviews Scheduled"
          value={stats.interviews}
          subtext="Technical & HR rounds"
          icon={CalendarCheck}
          tone="orange"
          onClick={() => navigate('/student/calendar')}
        />
        <StatCard
          label="Selected Applications"
          value={stats.selected}
          subtext="Offers received"
          icon={Award}
          tone="success"
          onClick={() => navigate('/student/applications')}
        />
      </section>

      {/* Three Aligned Application Tracker Sections */}
      <section
        aria-label="Application tracker status sections"
        className="tracker-three-sections"
      >
        <div className="tracker-sections-header">
          <div>
            <h2>Application Status Sections</h2>
            <p>
              Aligned columns for Applied, Pending, and Yet to Hear applications.
            </p>
          </div>
          <Link to="/student/applications" className="section-link">
            <span>Manage All Applications</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="tracker-buckets-grid">
          <TrackerBucketCard
            title="Applied Applications"
            subtitle="Submitted & awaiting screen"
            icon={Send}
            tone="applied"
            items={appliedApps}
            emptyTitle="No applications in Applied"
            emptyDesc="Newly submitted applications appear here."
            filterStatusLink="/student/applications?status=Applied"
          />

          <TrackerBucketCard
            title="Pending Applications"
            subtitle="Active rounds & interviews"
            icon={Clock}
            tone="pending"
            items={pendingApps}
            emptyTitle="No pending applications"
            emptyDesc="Active interviews and assessments appear here."
            filterStatusLink="/student/applications?status=Interview%20Scheduled"
          />

          <TrackerBucketCard
            title="Yet to Hear Applications"
            subtitle="Awaiting recruiter decision"
            icon={Hourglass}
            tone="waiting"
            items={yetToHearApps}
            emptyTitle="No applications awaiting reply"
            emptyDesc="Mark applications as Yet to Hear while waiting on decisions."
            filterStatusLink="/student/applications?status=Yet%20to%20Hear"
          />
        </div>
      </section>

      {/* Analytics Chart + Upcoming Recruitment Events */}
      <section className="dashboard-grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Pipeline Stage Analytics</h2>
              <p className="card-subtitle">
                Distribution of your applications by current status
              </p>
            </div>
            <Link to="/student/applications" className="section-link">
              <span>View all</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {applications.length === 0 ? (
            <EmptyState
              compact
              icon={Briefcase}
              title="No application metrics yet"
              description="Add your first internship application to visualize your recruitment funnel."
            />
          ) : (
            <div className="dashboard-chart-box">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 12, left: -18, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#F1F5F9' }}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      fontSize: '13px',
                    }}
                    formatter={(value) => [`${value} applications`, 'Count']}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={42}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.fullStatus}
                        fill={CHART_COLORS[entry.fullStatus] || '#0F172A'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card theme-interview-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Upcoming Interview &amp; Event Schedule</h2>
              <p className="card-subtitle">Scheduled rounds &amp; personal prep tasks</p>
            </div>
            <Link to="/student/calendar" className="section-link">
              <span>Calendar</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <EmptyState
              compact
              icon={CalendarClock}
              title="No upcoming events"
              description="Add timeline stages to an application or schedule a personal reminder."
            />
          ) : (
            <ul className="dashboard-list">
              {upcomingEvents.map((ev) => (
                <li key={ev.id} className="dashboard-list-item">
                  <div className="dashboard-date-box dashboard-date-teal">
                    <span className="date-box-month">
                      {new Date(`${ev.date}T00:00:00`).toLocaleDateString('en-US', {
                        month: 'short',
                      })}
                    </span>
                    <span className="date-box-day">{ev.date.slice(8, 10)}</span>
                  </div>
                  <div className="dashboard-list-body">
                    {ev.source === 'recruitment' ? (
                      <Link
                        to={`/student/applications/${ev.appId}`}
                        className="dashboard-item-title"
                      >
                        {ev.companyName} &mdash; {ev.title}
                      </Link>
                    ) : (
                      <Link to="/student/calendar" className="dashboard-item-title">
                        {ev.title}
                      </Link>
                    )}
                    <div className="dashboard-item-sub">
                      <span>
                        {ev.source === 'recruitment' ? ev.role : 'Personal Reminder'}
                      </span>
                      <span>&middot;</span>
                      <span className="highlight-teal">{formatRelativeDays(ev.date)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Colorful Separate Section Shortcut: Matiks & Logic Puzzles */}
      <section className="dashboard-puzzles-spotlight" aria-label="Puzzles section">
        <div className="spotlight-left">
          <span className="spotlight-badge">
            <Puzzle size={14} /> Separate Puzzles Section
          </span>
          <h2>Matiks Math &amp; Logic Puzzles Arena</h2>
          <p>
            Sharpen quantitative speed and technical problem-solving with rapid
            45-second Matiks mental math sprints, number sequences, Pinpoint, Mini
            Queens, and Zip Path.
          </p>
          <div className="spotlight-chips">
            <span className="spotlight-chip chip-violet">
              <Calculator size={14} /> Matiks Math
            </span>
            <span className="spotlight-chip chip-amber">
              <Crown size={14} /> Mini Queens
            </span>
            <span className="spotlight-chip chip-cyan">
              <Waypoints size={14} /> Zip Path
            </span>
          </div>
        </div>

        <div className="spotlight-actions">
          <Button
            size="lg"
            icon={Puzzle}
            className="spotlight-cta-btn"
            onClick={() => navigate('/student/puzzles')}
          >
            Open Puzzles Arena
          </Button>
        </div>
      </section>
    </div>
  );
}
