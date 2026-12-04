import { useEffect, useState } from 'react';
import { apiRequest } from '../api';

const EMPTY_FORM = {
  name: '',
  specialization: '',
  experience: '',
  consultationFee: '',
  availableTimings: '09:00 AM, 10:00 AM, 11:00 AM, 04:00 PM',
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('doctors');
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Doctor add/edit modal
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [docsData, apptsData] = await Promise.all([
        apiRequest('/doctors'),
        apiRequest('/appointments'),
      ]);
      setDoctors(docsData);
      setAppointments(apptsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openAddModal() {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setShowForm(true);
  }

  function openEditModal(doc) {
    setEditingId(doc._id);
    setFormData({
      name: doc.name,
      specialization: doc.specialization,
      experience: String(doc.experience),
      consultationFee: String(doc.consultationFee),
      availableTimings: doc.availableTimings.join(', '),
    });
    setShowForm(true);
  }

  async function handleDoctorSubmit(e) {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        experience: Number(formData.experience),
        consultationFee: Number(formData.consultationFee),
      };

      if (editingId) {
        const updated = await apiRequest(`/doctors/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setDoctors((prev) => prev.map((d) => (d._id === editingId ? updated : d)));
      } else {
        const created = await apiRequest('/doctors', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setDoctors((prev) => [created, ...prev]);
      }
      setShowForm(false);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDeleteDoctor(id) {
    if (!window.confirm('Delete this doctor profile?')) return;
    try {
      await apiRequest(`/doctors/${id}`, { method: 'DELETE' });
      setDoctors((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleStatusChange(appointmentId, newStatus) {
    try {
      const updated = await apiRequest(`/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setAppointments((prev) => prev.map((a) => (a._id === appointmentId ? updated : a)));
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
        <h2>Admin Dashboard</h2>
        {activeTab === 'doctors' && (
          <button className="btn btn-primary" onClick={openAddModal}>
            + Add Doctor
          </button>
        )}
      </div>

      <div className="tabs">
        <button
          className={`btn ${activeTab === 'doctors' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('doctors')}
        >
          Manage Doctors ({doctors.length})
        </button>
        <button
          className={`btn ${activeTab === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('appointments')}
        >
          All Appointments ({appointments.length})
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading dashboard...</p>
      ) : activeTab === 'doctors' ? (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Specialization</th>
                <th>Experience</th>
                <th>Fee</th>
                <th>Available Timings</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doc) => (
                <tr key={doc._id}>
                  <td>{doc.name}</td>
                  <td>{doc.specialization}</td>
                  <td>{doc.experience} yrs</td>
                  <td>₹{doc.consultationFee}</td>
                  <td>{doc.availableTimings.join(', ')}</td>
                  <td style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(doc)}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteDoctor(doc._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt._id}>
                  <td>
                    <div>{appt.patient?.name || 'Unknown'}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{appt.patient?.email}</div>
                  </td>
                  <td>
                    <div>{appt.doctor?.name || 'Removed'}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{appt.doctor?.specialization}</div>
                  </td>
                  <td>{appt.date}</td>
                  <td>{appt.timeSlot}</td>
                  <td>{appt.reason || '—'}</td>
                  <td>
                    <span className={`status-badge status-${appt.status}`}>{appt.status}</span>
                  </td>
                  <td>
                    <select
                      value={appt.status}
                      onChange={(e) => handleStatusChange(appt._id, e.target.value)}
                      style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId ? 'Edit Doctor' : 'Add New Doctor'}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowForm(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleDoctorSubmit}>
              <div className="form-group">
                <label>Doctor Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Dr. Rajesh Gupta"
                  required
                />
              </div>

              <div className="form-group">
                <label>Specialization</label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  placeholder="Cardiology"
                  required
                />
              </div>

              <div className="form-group">
                <label>Experience (years)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Consultation Fee (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.consultationFee}
                  onChange={(e) => setFormData({ ...formData, consultationFee: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Available Timings (comma separated)</label>
                <input
                  type="text"
                  value={formData.availableTimings}
                  onChange={(e) => setFormData({ ...formData, availableTimings: e.target.value })}
                  placeholder="09:00 AM, 10:00 AM, 04:00 PM"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Save Changes' : 'Add Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
