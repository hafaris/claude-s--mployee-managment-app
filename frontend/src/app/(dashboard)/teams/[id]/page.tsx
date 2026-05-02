'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import type { Team, Task, User, TeamReport, MemberContribution } from '@/types';

function scoreColor(score: number) {
  if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
  if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
  if (score >= 40) return 'text-orange-600 bg-orange-50 border-orange-200';
  return 'text-red-600 bg-red-50 border-red-200';
}

function barColor(value: number) {
  if (value >= 80) return 'bg-green-500';
  if (value >= 60) return 'bg-yellow-400';
  if (value >= 40) return 'bg-orange-400';
  return 'bg-red-500';
}

function ContributionCard({ mc }: { mc: MemberContribution }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      {/* Identity header */}
      <div className="flex items-center gap-4 mb-4">
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-base shrink-0">
          {mc.fullName.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 text-sm">{mc.fullName}</p>
          <p className="text-xs text-gray-500">@{mc.username}</p>
          {mc.position && <p className="text-xs text-gray-400 mt-0.5">{mc.position}</p>}
        </div>
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${scoreColor(mc.performanceScore)}`}>
          {mc.performanceScore.toFixed(1)} score
        </span>
      </div>

      {/* Stat boxes */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        {[
          { label: 'Assigned', value: mc.totalAssigned, highlight: false },
          { label: 'Done', value: mc.completed, highlight: false },
          { label: 'In Progress', value: mc.inProgress, highlight: false },
          { label: 'Overdue', value: mc.overdue, highlight: mc.overdue > 0 },
        ].map((s) => (
          <div key={s.label} className="bg-gray-50 rounded-lg p-3 text-center">
            <p className={`text-lg font-bold ${s.highlight ? 'text-red-600' : 'text-gray-900'}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Rate bars */}
      <div className="space-y-2">
        {[
          { label: 'Completion Rate', value: mc.completionRate },
          { label: 'On-Time Delivery', value: mc.onTimeDeliveryRate },
        ].map((bar) => (
          <div key={bar.label}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-500">{bar.label}</span>
              <span className="text-xs font-medium text-gray-700">{bar.value.toFixed(0)}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all ${barColor(bar.value)}`} style={{ width: `${bar.value}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Footer detail */}
      {mc.totalAssigned > 0 && (
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400 flex-wrap">
          <span>{mc.completedOnTime} on time</span>
          <span>·</span>
          <span>{mc.completedLate} late</span>
          <span>·</span>
          <span>{mc.todo} to do</span>
          <span>·</span>
          <span>{mc.cancelled} cancelled</span>
        </div>
      )}
    </div>
  );
}

const STATUS_CONFIG = {
  TODO: { label: 'To Do', color: 'bg-gray-100 text-gray-700' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
  IN_REVIEW: { label: 'In Review', color: 'bg-yellow-100 text-yellow-700' },
  DONE: { label: 'Done', color: 'bg-green-100 text-green-700' },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-700' },
};

const PRIORITY_CONFIG = {
  LOW: { label: 'Low', color: 'text-gray-500' },
  MEDIUM: { label: 'Medium', color: 'text-blue-500' },
  HIGH: { label: 'High', color: 'text-orange-500' },
  CRITICAL: { label: 'Critical', color: 'text-red-600' },
};

function AddMemberModal({ teamId, onClose, onAdded }: { teamId: number; onClose: () => void; onAdded: () => void }) {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/users').then(({ data }) => setUsers(data));
  }, []);

  async function addUser(userId: number) {
    setLoading(true);
    try {
      await api.post(`/teams/${teamId}/members/${userId}`);
      onAdded();
      onClose();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      alert(e.response?.data?.error || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  }

  const filtered = users.filter((u) =>
    u.fullName.toLowerCase().includes(search.toLowerCase()) ||
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Add Member</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-4">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-3"
            placeholder="Search users…" />
          <div className="max-h-60 overflow-y-auto space-y-1">
            {filtered.map((user) => (
              <button key={user.id} onClick={() => addUser(user.id)} disabled={loading}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-indigo-50 rounded-lg text-left transition-colors disabled:opacity-50">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-sm flex-shrink-0">
                  {user.fullName.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{user.fullName}</p>
                  <p className="text-xs text-gray-500">@{user.username} · {user.position || user.role}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateTaskModal({ teamId, members, onClose, onCreated }: {
  teamId: number;
  members: Team['members'];
  onClose: () => void;
  onCreated: () => void;
}) {
  const [form, setForm] = useState({
    title: '', description: '', assigneeId: '', priority: 'MEDIUM', dueDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/tasks', {
        ...form,
        teamId,
        assigneeId: form.assigneeId ? Number(form.assigneeId) : null,
        dueDate: form.dueDate || null,
      });
      onCreated();
      onClose();
    } catch {
      setError('Failed to create task');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Create Task</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
            <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              placeholder="Task title" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
              rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Assignee</label>
              <select value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white">
                <option value="">Unassigned</option>
                {members?.map((m) => (
                  <option key={m.userId} value={m.userId}>{m.fullName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Priority</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Due Date</label>
            <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium disabled:opacity-60">
              {loading ? 'Creating…' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TeamDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [team, setTeam] = useState<Team | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'tasks' | 'members' | 'report'>('tasks');
  const [showAddMember, setShowAddMember] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [report, setReport] = useState<TeamReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportFetched, setReportFetched] = useState(false);

  async function fetchAll() {
    const [teamRes, tasksRes] = await Promise.all([
      api.get(`/teams/${id}`),
      api.get(`/tasks/team/${id}`),
    ]);
    setTeam(teamRes.data);
    setTasks(tasksRes.data);
    setLoading(false);
  }

  useEffect(() => { fetchAll(); }, [id]);

  useEffect(() => {
    if (tab !== 'report' || reportFetched) return;
    setReportLoading(true);
    setReportError('');
    api.get(`/teams/${id}/report`)
      .then(({ data }) => setReport(data))
      .catch(() => setReportError('Failed to load report.'))
      .finally(() => { setReportLoading(false); setReportFetched(true); });
  }, [tab, id, reportFetched]);

  async function updateTaskStatus(taskId: number, status: string) {
    await api.patch(`/tasks/${taskId}/status`, { status });
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: status as Task['status'] } : t));
  }

  async function removeMember(userId: number) {
    if (!confirm('Remove this member from the team?')) return;
    await api.delete(`/teams/${id}/members/${userId}`);
    fetchAll();
  }

  async function deleteTask(taskId: number) {
    if (!confirm('Delete this task?')) return;
    await api.delete(`/tasks/${taskId}`);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }

  if (loading) {
    return (
      <div className="p-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-2" />
        <div className="h-4 bg-gray-100 rounded w-64" />
      </div>
    );
  }

  if (!team) return <div className="p-8 text-gray-500">Team not found.</div>;

  const tasksByStatus = {
    TODO: tasks.filter((t) => t.status === 'TODO'),
    IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS'),
    IN_REVIEW: tasks.filter((t) => t.status === 'IN_REVIEW'),
    DONE: tasks.filter((t) => t.status === 'DONE'),
    CANCELLED: tasks.filter((t) => t.status === 'CANCELLED'),
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <button onClick={() => router.push('/teams')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          All Teams
        </button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{team.name}</h1>
            {team.description && <p className="text-gray-500 mt-1">{team.description}</p>}
            {team.manager && (
              <p className="text-sm text-gray-500 mt-1">
                Manager: <span className="font-medium text-gray-700">{team.manager.fullName}</span>
              </p>
            )}
          </div>
          <div className="flex gap-2">
            {tab === 'members' && (
              <button onClick={() => setShowAddMember(true)}
                className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2 px-3 rounded-lg text-sm transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Add Member
              </button>
            )}
            {tab === 'tasks' && (
              <button onClick={() => setShowCreateTask(true)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-3 rounded-lg text-sm transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Task
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Members', value: team.memberCount },
          { label: 'Total Tasks', value: tasks.length },
          { label: 'In Progress', value: tasksByStatus.IN_PROGRESS.length },
          { label: 'Completed', value: tasksByStatus.DONE.length },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit mb-6">
        {(['tasks', 'members', 'report'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
              tab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}>
            {t === 'tasks' ? `Tasks (${tasks.length})` : t === 'members' ? `Members (${team.memberCount})` : 'Report'}
          </button>
        ))}
      </div>

      {/* Tasks Tab */}
      {tab === 'tasks' && (
        <div className="space-y-6">
          {Object.entries(tasksByStatus).filter(([, t]) => t.length > 0).map(([status, statusTasks]) => (
            <div key={status}>
              <div className="flex items-center gap-2 mb-3">
                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_CONFIG[status as keyof typeof STATUS_CONFIG].color}`}>
                  {STATUS_CONFIG[status as keyof typeof STATUS_CONFIG].label}
                </span>
                <span className="text-xs text-gray-400">{statusTasks.length}</span>
              </div>
              <div className="space-y-2">
                {statusTasks.map((task) => (
                  <div key={task.id}
                    className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-4 hover:shadow-sm transition-shadow group">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2">
                        <span className="font-mono text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded border border-gray-200 shrink-0 mt-0.5">
                          {task.taskRef}
                        </span>
                        <p className="font-medium text-gray-900 text-sm">{task.title}</p>
                        <span className={`text-xs font-medium shrink-0 ${PRIORITY_CONFIG[task.priority as keyof typeof PRIORITY_CONFIG].color}`}>
                          {PRIORITY_CONFIG[task.priority as keyof typeof PRIORITY_CONFIG].label}
                        </span>
                      </div>
                      {task.description && (
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{task.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-2">
                        {task.assignee && (
                          <div className="flex items-center gap-1">
                            <div className="w-4 h-4 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-semibold">
                              {task.assignee.fullName.charAt(0)}
                            </div>
                            <span className="text-xs text-gray-500">{task.assignee.fullName}</span>
                          </div>
                        )}
                        {task.dueDate && (
                          <span className="text-xs text-gray-400">Due {task.dueDate}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select value={task.status}
                        onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500">
                        {Object.keys(STATUS_CONFIG).map((s) => (
                          <option key={s} value={s}>{STATUS_CONFIG[s as keyof typeof STATUS_CONFIG].label}</option>
                        ))}
                      </select>
                      <button onClick={() => deleteTask(task.id)}
                        className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {tasks.length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-500">No tasks yet. Create the first one!</p>
            </div>
          )}
        </div>
      )}

      {/* Members Tab */}
      {tab === 'members' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {team.members?.map((member) => (
            <div key={member.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold shrink-0">
                {member.fullName.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 text-sm truncate">{member.fullName}</p>
                <p className="text-xs text-gray-500">@{member.username}</p>
                {member.position && <p className="text-xs text-gray-400 mt-0.5">{member.position}</p>}
              </div>
              <button onClick={() => removeMember(member.userId)}
                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
          {(team.members?.length ?? 0) === 0 && (
            <div className="col-span-3 text-center py-16 text-gray-500">No members yet.</div>
          )}
        </div>
      )}

      {/* Report Tab */}
      {tab === 'report' && (
        <div>
          {reportLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0" />
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-40 mb-2" />
                      <div className="h-3 bg-gray-100 rounded w-24" />
                    </div>
                    <div className="h-7 bg-gray-200 rounded-full w-20" />
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    {[...Array(4)].map((_, j) => <div key={j} className="h-14 bg-gray-100 rounded-lg" />)}
                  </div>
                </div>
              ))}
            </div>
          ) : reportError ? (
            <div className="text-center py-16">
              <p className="text-red-500 text-sm">{reportError}</p>
              <button onClick={() => setReportFetched(false)}
                className="mt-3 text-sm text-indigo-600 hover:underline">Try again</button>
            </div>
          ) : !report || report.memberContributions.length === 0 ? (
            <div className="text-center py-16 text-gray-500">No contribution data available yet.</div>
          ) : (
            <div>
              <p className="text-xs text-gray-400 mb-4">
                Generated {new Date(report.generatedAt).toLocaleString()} · {report.totalMembers} members · {report.totalTasks} tasks
              </p>
              <div className="space-y-4">
                {report.memberContributions.map((mc) => <ContributionCard key={mc.userId} mc={mc} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {showAddMember && (
        <AddMemberModal teamId={Number(id)} onClose={() => setShowAddMember(false)} onAdded={fetchAll} />
      )}
      {showCreateTask && (
        <CreateTaskModal teamId={Number(id)} members={team.members} onClose={() => setShowCreateTask(false)} onCreated={fetchAll} />
      )}
    </div>
  );
}
