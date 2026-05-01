import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import { Plus, Edit2, Trash2, Clock, CheckCircle, ShieldAlert } from 'lucide-react';
import TaskModal from '../components/TaskModal';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    if (user.role === 'admin') {
      try {
        const res = await api.get('/auth/users');
        // Exclude current admin from the list
        setUsers(res.data.data.filter(u => u._id !== user.id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${id}`);
        setTasks(tasks.filter(t => t._id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const openModal = (task = null) => {
    setCurrentTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setCurrentTask(null);
    setIsModalOpen(false);
  };

  if (loading) return <div className="container mt-8 text-center">Loading tasks...</div>;

  // Group tasks by user if admin
  const groupedTasks = tasks.reduce((acc, task) => {
    const userId = task.user?._id || task.user || 'unassigned';
    const userName = task.user?.name || task.user || 'Unknown User';

    if (!acc[userId]) {
      acc[userId] = { name: userName, tasks: [] };
    }
    acc[userId].tasks.push(task);
    return acc;
  }, {});

  const renderTaskCard = (task) => (
    <div className="card task-card" key={task._id}>
      <div className="task-header">
        <h3 className="task-title">{task.title}</h3>
        <span className={`task-status status-${task.status}`}>
          {task.status}
        </span>
      </div>
      <p className="task-desc">{task.description}</p>

      {task.assignedByAdmin && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          backgroundColor: 'rgba(240, 185, 11, 0.08)',
          border: '1px solid var(--primary-color)',
          borderRadius: '4px',
          padding: '0.4rem 0.75rem',
          marginBottom: '1rem',
          fontSize: '0.8rem',
          color: 'var(--primary-color)',
          fontWeight: '500'
        }}>
          <ShieldAlert size={14} />
          Assigned by Admin
        </div>
      )}

      <div className="task-footer">
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {new Date(task.createdAt).toLocaleDateString()}
        </span>
        <div className="task-actions">
          <button className="icon-btn" onClick={() => openModal(task)} title="Edit">
            <Edit2 size={18} />
          </button>
          <button className="icon-btn danger" onClick={() => handleDelete(task._id)} title="Delete">
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container">
      <div className="dashboard-header">
        <div>
          <h2>{user.role === 'admin' ? 'Admin — All User Tasks' : 'Your Tasks'}</h2>
          <p>{user.role === 'admin' ? 'Manage and assign tasks across all registered users' : 'Manage your daily activities'}</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={20} /> {user.role === 'admin' ? 'Assign Task' : 'New Task'}
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="card text-center" style={{ padding: '4rem 2rem' }}>
          <h3 className="text-muted">No tasks found</h3>
          <p>Create your first task to get started!</p>
        </div>
      ) : user.role === 'admin' ? (
        <div>
          {Object.entries(groupedTasks).map(([userId, group]) => (
            <div key={userId} className="mb-8">
              <h3 className="mb-4" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', color: 'var(--primary-color)' }}>
                {group.name}
              </h3>
              <div className="task-grid">
                {group.tasks.map(task => renderTaskCard(task))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="task-grid">
          {tasks.map(task => renderTaskCard(task))}
        </div>
      )}

      {isModalOpen && (
        <TaskModal
          task={currentTask}
          onClose={closeModal}
          onSave={fetchTasks}
          users={users}
        />
      )}
    </div>
  );
};

export default Dashboard;
