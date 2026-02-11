import React, { useEffect, useMemo, useState } from 'react';
import { apiRequest } from './api';

const initialTask = { title: '', description: '', status: 'pending' };

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('jwt_token') || '');
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [authMode, setAuthMode] = useState('login');
  const [message, setMessage] = useState('');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [taskForm, setTaskForm] = useState(initialTask);
  const [editingTaskId, setEditingTaskId] = useState('');
  const [loading, setLoading] = useState(false);

  const isLoggedIn = useMemo(() => Boolean(token), [token]);

  const notify = (text) => setMessage(text);

  const saveToken = (newToken) => {
    localStorage.setItem('jwt_token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('jwt_token');
    setToken('');
    setUser(null);
    setTasks([]);
    notify('Logged out');
  };

  const fetchProfile = async (authToken = token) => {
    const res = await apiRequest('/auth/me', { method: 'GET' }, authToken);
    setUser(res.data);
  };

  const fetchTasks = async (authToken = token) => {
    const res = await apiRequest('/tasks', { method: 'GET' }, authToken);
    setTasks(res.data.items || []);
  };

  useEffect(() => {
    if (!isLoggedIn) return;

    (async () => {
      try {
        await fetchProfile();
        await fetchTasks();
      } catch (error) {
        notify(error.message);
        logout();
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        authMode === 'login'
          ? { email: authForm.email, password: authForm.password }
          : authForm;

      const res = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      const newToken = res.data.token;
      saveToken(newToken);
      setUser(res.data.user);
      notify(res.message || 'Authenticated');
      setAuthForm({ name: '', email: '', password: '' });
      await fetchTasks(newToken);
    } catch (error) {
      notify(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const endpoint = editingTaskId ? `/tasks/${editingTaskId}` : '/tasks';
      const method = editingTaskId ? 'PATCH' : 'POST';
      const res = await apiRequest(
        endpoint,
        {
          method,
          body: JSON.stringify(taskForm)
        },
        token
      );

      notify(res.message || 'Task saved');
      setTaskForm(initialTask);
      setEditingTaskId('');
      await fetchTasks();
    } catch (error) {
      notify(error.message);
    } finally {
      setLoading(false);
    }
  };

  const editTask = (task) => {
    setEditingTaskId(task._id);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      status: task.status
    });
  };

  const removeTask = async (id) => {
    setLoading(true);
    setMessage('');
    try {
      const res = await apiRequest(`/tasks/${id}`, { method: 'DELETE' }, token);
      notify(res.message || 'Task deleted');
      await fetchTasks();
    } catch (error) {
      notify(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="container">
        <h1>API Tester UI</h1>
        <p>Register or login to test protected endpoints.</p>
        <div className="card">
          <div className="row">
            <button onClick={() => setAuthMode('login')}>Login</button>
            <button onClick={() => setAuthMode('register')}>Register</button>
          </div>

          <form onSubmit={handleAuthSubmit}>
            {authMode === 'register' && (
              <input
                placeholder="Name"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                required
              />
            )}
            <input
              placeholder="Email"
              type="email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              required
            />
            <input
              placeholder="Password"
              type="password"
              minLength={8}
              title="At least 8 chars, including uppercase, lowercase, and a number"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              required
            />
            <button disabled={loading} type="submit">
              {loading ? 'Please wait...' : authMode === 'login' ? 'Login' : 'Create account'}
            </button>
          </form>
        </div>
        {message && <p className="message">{message}</p>}
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Dashboard</h1>
      <p>
        Logged in as <strong>{user?.name || user?.email}</strong> ({user?.role})
      </p>
      <div className="row">
        <button onClick={logout}>Logout</button>
        <button
          onClick={() => {
            setEditingTaskId('');
            setTaskForm(initialTask);
          }}
        >
          Clear form
        </button>
      </div>

      <div className="card">
        <h2>{editingTaskId ? 'Edit Task' : 'Create Task'}</h2>
        <form onSubmit={handleTaskSubmit}>
          <input
            placeholder="Title"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            required
          />
          <textarea
            placeholder="Description"
            value={taskForm.description}
            onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
          />
          <select
            value={taskForm.status}
            onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
          >
            <option value="pending">pending</option>
            <option value="in_progress">in_progress</option>
            <option value="done">done</option>
          </select>
          <button disabled={loading} type="submit">
            {editingTaskId ? 'Update task' : 'Create task'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Tasks</h2>
        {tasks.length === 0 && <p>No tasks yet.</p>}
        {tasks.map((task) => (
          <div key={task._id} className="task">
            <strong>{task.title}</strong>
            <p>{task.description}</p>
            <small>Status: {task.status}</small>
            <div className="row">
              <button onClick={() => editTask(task)}>Edit</button>
              <button onClick={() => removeTask(task._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {message && <p className="message">{message}</p>}
    </div>
  );
}
