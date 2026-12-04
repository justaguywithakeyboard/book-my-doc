import { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadAppointments() {
    setLoading(true);
    try {
      const data = await apiRequest('/appointments/my');
      setAppointments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleCancel(id) {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      const updated = await apiRequest(`/appointments/${id}/cancel`, {
        method: 'PATCH',
      });
      setAppointments((prev) => prev.map((a) => (a._id === id ? updated : a)));
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="container">
      <h2 style={{ marginBottom: '18px' }}>My Upcoming & Past Appointments</h2>
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <div className="card">
          <p>You have no appointments yet. Browse doctors to book one!</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt._id}>
                  <td>{appt.doctor?.name || 'Removed Doctor'}</td>
                  <td>{appt.doctor?.specialization || '-'}</td>
                  <td>{appt.date}</td>
                  <td>{appt.timeSlot}</td>
                  <td>{appt.doctor ? `₹${appt.doctor.consultationFee}` : '-'}</td>
                  <td>
                    <span className={`status-badge status-${appt.status}`}>{appt.status}</span>
                  </td>
                  <td>
                    {appt.status !== 'Cancelled' && appt.status !== 'Completed' ? (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(appt._id)}
                      >
                        Cancel
                      </button>
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
