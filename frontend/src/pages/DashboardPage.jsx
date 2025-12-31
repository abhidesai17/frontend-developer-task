import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuthStore } from '../store/authStore';
import { getMe, updateMe } from '../services/userService';
import { createTask, deleteTask, listTasks, updateTask } from '../services/taskService';

export default function DashboardPage() {
  const navigate = useNavigate();
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [tasks, setTasks] = useState([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const filteredParams = useMemo(() => {
    const params = {};
    if (q.trim()) params.q = q.trim();
    if (status) params.status = status;
    return params;
  }, [q, status]);

  const logout = () => {
    clearAuth();
    navigate('/login', { replace: true });
  };

  const refresh = async () => {
    const [{ user: me }, { tasks: t }] = await Promise.all([getMe(), listTasks(filteredParams)]);
    setUser(me);
    setTasks(t);
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        await refresh();
      } catch (err) {
        if (!alive) return;
        setError(err?.response?.data?.message || 'Failed to load dashboard');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredParams.q, filteredParams.status]);

  const onUpdateProfile = async () => {
    setError('');
    try {
      const { user: updated } = await updateMe({ name: user?.name });
      setUser(updated);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update profile');
    }
  };

  const onCreateTask = async () => {
    if (!newTitle.trim()) return;
    setError('');
    try {
      await createTask({ title: newTitle.trim(), description: newDescription.trim() });
      setNewTitle('');
      setNewDescription('');
      await refresh();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create task');
    }
  };

  const toggleStatus = async (task) => {
    setError('');
    try {
      await updateTask(task._id, { status: task.status === 'pending' ? 'completed' : 'pending' });
      await refresh();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update task');
    }
  };

  const onDelete = async (task) => {
    setError('');
    try {
      await deleteTask(task._id);
      await refresh();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete task');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-slate-600">Manage your profile and tasks.</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" onClick={logout} className="bg-slate-700 hover:bg-slate-600">
            Logout
          </Button>
        </div>
      </div>

      {loading ? <div className="mt-6 text-sm text-slate-600">Loading…</div> : null}
      {error ? <div className="mt-6 text-sm text-red-600">{error}</div> : null}

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <h2 className="text-lg font-semibold">Profile</h2>
          <div className="mt-4 space-y-3">
            <Input
              label="Name"
              value={user?.name || ''}
              onChange={(e) => setUser({ ...user, name: e.target.value })}
            />
            <Input label="Email" value={user?.email || ''} readOnly disabled />
            <Button type="button" onClick={onUpdateProfile}>
              Save profile
            </Button>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <h2 className="text-lg font-semibold">Create task</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input label="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
              <Input
                label="Description"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
            <div className="mt-4">
              <Button type="button" onClick={onCreateTask}>
                Add task
              </Button>
            </div>
          </Card>

          <Card>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">Tasks</h2>
                <p className="text-sm text-slate-600">Search and filter your tasks.</p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Input label="Search" placeholder="Search title…" value={q} onChange={(e) => setQ(e.target.value)} />
                <label className="block">
                  <span className="block text-sm font-medium text-slate-700">Status</span>
                  <select
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="">All</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {tasks.length === 0 ? (
                <div className="py-6 text-sm text-slate-600">No tasks found.</div>
              ) : (
                tasks.map((t) => (
                  <div key={t._id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{t.title}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${
                            t.status === 'completed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                      {t.description ? <div className="text-sm text-slate-600">{t.description}</div> : null}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        onClick={() => toggleStatus(t)}
                        className="bg-slate-700 hover:bg-slate-600"
                      >
                        Toggle
                      </Button>
                      <Button type="button" onClick={() => onDelete(t)} className="bg-red-600 hover:bg-red-500">
                        Delete
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
