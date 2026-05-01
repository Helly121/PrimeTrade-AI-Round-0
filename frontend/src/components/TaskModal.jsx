import { useState, useContext } from 'react';
import { X } from 'lucide-react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const TaskModal = ({ task, onClose, onSave, users = [] }) => {
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    title: task ? task.title : '',
    description: task ? task.description : '',
    status: task ? task.status : 'pending',
    assignedUserId: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        status: formData.status,
      };

      if (task) {
        await api.put(`/tasks/${task._id}`, payload);
      } else {
        // If admin selected a user to assign to, include it
        if (user.role === 'admin' && formData.assignedUserId) {
          payload.user = formData.assignedUserId;
        }
        await api.post('/tasks', payload);
      }
      onSave();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save task');
      setLoading(false);
    }
  };

  const isCreatingAsAdmin = user.role === 'admin' && !task;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>{task ? 'Edit Task' : isCreatingAsAdmin ? 'Create & Assign Task' : 'Create New Task'}</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Admin: Assign to specific user */}
          {isCreatingAsAdmin && (
            <div className="form-group">
              <label className="form-label">
                Assign To User <span style={{ color: 'var(--text-muted)', fontWeight: '400' }}>(leave blank to assign to yourself)</span>
              </label>
              <select
                name="assignedUserId"
                className="form-input"
                value={formData.assignedUserId}
                onChange={handleChange}
              >
                <option value="">— Assign to yourself —</option>
                {users.map(u => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.email}) — {u.role}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              type="text"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleChange}
              required
              maxLength="100"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-input"
              rows="4"
              value={formData.description}
              onChange={handleChange}
              required
              maxLength="500"
            ></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              name="status"
              className="form-input"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
