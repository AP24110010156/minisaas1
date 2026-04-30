import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchTasks, fetchInsights, addTask, updateTask, deleteTask } from '../features/tasksSlice'
import { logout } from '../features/authSlice'
import { io } from 'socket.io-client'
import { LayoutDashboard, Plus, Trash2, LogOut } from 'lucide-react'

export default function Dashboard() {
  const dispatch = useDispatch()
  const { user } = useSelector(state => state.auth)
  const { tasks, insights } = useSelector(state => state.tasks)

  const [formData, setFormData] = useState({ title: '', description: '', category: '', deadline: '' })

  useEffect(() => {
    dispatch(fetchTasks())
    dispatch(fetchInsights())

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000')
    socket.on('task_updated', () => {
      dispatch(fetchTasks())
      dispatch(fetchInsights())
    })

    return () => socket.disconnect()
  }, [dispatch])

  const handleAddTask = e => {
    e.preventDefault()
    dispatch(addTask(formData))
    setFormData({ title: '', description: '', category: '', deadline: '' })
  }

  const handleStatusChange = (id, status) => {
    dispatch(updateTask({ id, taskData: { status } }))
  }

  const handleDelete = id => {
    dispatch(deleteTask(id))
  }

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
          <img src="/logo.png" alt="MiniSaaS Logo" style={{ width: '40px', height: '40px', borderRadius: '8px' }} />
          <h1 style={{ marginBottom: 0 }}>MiniSaaS</h1>
        </div>
        <div className="nav-link active">
          <LayoutDashboard size={20} /> Dashboard
        </div>
        <button onClick={() => dispatch(logout())} className="nav-link" style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', marginTop: 'auto' }}>
          <LogOut size={20} /> Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="header">
          <h2>Welcome back, {user?.username}</h2>
        </div>

        {/* Insights */}
        {insights && (
          <div className="insights-grid">
            <div className="insight-card glass">
              <span style={{ color: 'var(--text-muted)' }}>Total Tasks</span>
              <div className="insight-value">{insights.totalTasks}</div>
            </div>
            <div className="insight-card glass">
              <span style={{ color: 'var(--text-muted)' }}>Completed Tasks</span>
              <div className="insight-value">{insights.completedTasks}</div>
            </div>
            <div className="insight-card glass">
              <span style={{ color: 'var(--text-muted)' }}>Tasks Completed Today</span>
              <div className="insight-value">{insights.completedToday}</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--success)' }}>You completed {insights.completedToday} tasks today!</p>
            </div>
            <div className="insight-card glass">
              <span style={{ color: 'var(--text-muted)' }}>Pending Tasks</span>
              <div className="insight-value">{insights.pendingTasks}</div>
            </div>
            <div className="insight-card glass">
              <span style={{ color: 'var(--text-muted)' }}>Most Active Category</span>
              <div className="insight-value" style={{ fontSize: '1.5rem' }}>{insights.mostActiveCategory}</div>
            </div>
          </div>
        )}

        <div className="content-grid">
          {/* Task List */}
          <div className="task-list">
            <h3 style={{ marginBottom: '16px' }}>Your Tasks (Sorted by Priority)</h3>
            {tasks.map(task => {
              const isOverdue = task.priorityScore > 1000 && task.status !== 'Completed';
              const isHigh = task.priorityScore > 990 && task.status !== 'Completed';
              let className = "task-item glass";
              if (isOverdue) className += " task-overdue";
              else if (isHigh) className += " task-high-priority";

              return (
                <div key={task._id} className={className}>
                  <div className="task-info">
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>ID: {task._id}</p>
                    <h3>{task.title} <span className={`badge ${task.status === 'Completed' ? 'completed' : task.status === 'In Progress' ? 'progress' : 'pending'}`}>{task.status}</span></h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px' }}>{task.description}</p>
                    <div className="task-meta">
                      <span>Category: {task.category}</span>
                      <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
                      <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
                      <span style={{ color: 'var(--accent)' }}>Priority: {task.priorityScore > 1000 ? 'Highest (Overdue)' : Math.round(task.priorityScore)}</span>
                    </div>
                  </div>
                  <div className="task-actions">
                    <select
                      value={task.status}
                      onChange={e => handleStatusChange(task._id, e.target.value)}
                      style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-glass)', color: 'white', padding: '4px 8px', borderRadius: '4px', marginRight: '8px' }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button onClick={() => handleDelete(task._id)}><Trash2 size={18} color="var(--danger)" /></button>
                  </div>
                </div>
              )
            })}
            {tasks.length === 0 && <p>No tasks yet. Create one!</p>}
          </div>

          {/* Add Task Form */}
          <div>
            <div className="glass" style={{ padding: '24px', position: 'sticky', top: '32px' }}>
              <h3 style={{ marginBottom: '20px' }}>Create New Task</h3>
              <form onSubmit={handleAddTask}>
                <div className="input-group">
                  <label>Title</label>
                  <input required type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Description</label>
                  <input required type="text" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Category</label>
                  <input required type="text" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="e.g. Work, Personal" />
                </div>
                <div className="input-group">
                  <label>Deadline</label>
                  <input required type="date" value={formData.deadline} onChange={e => setFormData({ ...formData, deadline: e.target.value })} />
                </div>
                <button type="submit" className="btn-primary" style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                  <Plus size={20} /> Add Task
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
