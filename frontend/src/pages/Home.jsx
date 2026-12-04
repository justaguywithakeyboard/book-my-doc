import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../AuthContext';

const SPECIALIZATIONS = [
  'All',
  'Cardiology',
  'Dermatology',
  'Pediatrics',
  'Orthopedics',
  'General Medicine',
  'Gynecology',
  'Neurology',
  'ENT',
  'Ophthalmology',
];

export default function Home() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking Modal state
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('');
  const [reason, setReason] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [bookingMsg, setBookingMsg] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  async function fetchDoctors(specQuery = '') {
    setLoading(true);
    setError('');
    try {
      const query = specQuery ? `?specialization=${encodeURIComponent(specQuery)}` : '';
      const data = await apiRequest(`/doctors${query}`);
      setDoctors(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (!selectedDoctor || !date) return;
    apiRequest(`/doctors/${selectedDoctor._id}/booked-slots?date=${date}`)
      .then((slots) => setBookedSlots(slots))
      .catch(() => setBookedSlots([]));
  }, [selectedDoctor, date]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    fetchDoctors(search);
  }

  function handleChipClick(spec) {
    const val = spec === 'All' ? '' : spec;
    setSearch(val);
    fetchDoctors(val);
  }

  function openBookingModal(doctor) {
    if (!user) {
      navigate('/login');
      return;
    }
    setSelectedDoctor(doctor);
    setTimeSlot('');
    setReason('');
    setBookingMsg({ type: '', text: '' });
  }

  async function handleBook(e) {
    e.preventDefault();
    if (!timeSlot) {
      setBookingMsg({ type: 'error', text: 'Please select a time slot.' });
      return;
    }
    setSubmitting(true);
    setBookingMsg({ type: '', text: '' });
    try {
      await apiRequest('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          doctorId: selectedDoctor._id,
          date,
          timeSlot,
          reason,
        }),
      });
      setBookingMsg({ type: 'success', text: 'Appointment booked successfully!' });
      setBookedSlots((prev) => [...prev, timeSlot]);
      setTimeSlot('');
    } catch (err) {
      setBookingMsg({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="container">
      <div className="hero">
        <h1>Book Your Doctor Appointment</h1>
        <p>Browse specialists, check real-time slot availability, and book in seconds.</p>

        <form className="search-bar" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by specialization (e.g. Cardiology)"
          />
          <button type="submit" className="btn btn-secondary">
            Search
          </button>
        </form>

        <div className="filter-chips">
          {SPECIALIZATIONS.map((spec) => (
            <button
              key={spec}
              type="button"
              className={`chip ${(spec === 'All' && !search) || search.toLowerCase() === spec.toLowerCase() ? 'active' : ''}`}
              onClick={() => handleChipClick(spec)}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading doctors...</p>
      ) : doctors.length === 0 ? (
        <div className="card">
          <p>No doctors found matching that specialization.</p>
        </div>
      ) : (
        <div className="doctors-grid">
          {doctors.map((doc) => (
            <div key={doc._id} className="card doctor-card">
              <div>
                <div className="doctor-header">
                  <div className="doctor-name">{doc.name}</div>
                  <span className="spec-badge">{doc.specialization}</span>
                </div>

                <div className="doctor-meta" style={{ marginTop: '12px' }}>
                  <div>
                    <strong>Experience:</strong> {doc.experience} years
                  </div>
                  <div>
                    <strong>Consultation Fee:</strong> ₹{doc.consultationFee}
                  </div>
                  <div>
                    <strong>Available Timings:</strong>
                    <div className="timings-list">
                      {doc.availableTimings.map((t) => (
                        <span key={t} className="timing-tag">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {user?.role !== 'admin' && (
                <button className="btn btn-primary" onClick={() => openBookingModal(doc)}>
                  Book Appointment
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {selectedDoctor && (
        <div className="modal-backdrop" onClick={() => setSelectedDoctor(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Book with {selectedDoctor.name}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelectedDoctor(null)}>
                ✕
              </button>
            </div>

            {bookingMsg.text && (
              <div className={`alert ${bookingMsg.type === 'error' ? 'alert-error' : 'alert-success'}`}>
                {bookingMsg.text}
              </div>
            )}

            <form onSubmit={handleBook}>
              <div className="form-group">
                <label>Appointment Date</label>
                <input
                  type="date"
                  min={today}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setTimeSlot('');
                  }}
                  required
                />
              </div>

              <div className="form-group">
                <label>Select Time Slot</label>
                <div className="slots-grid">
                  {selectedDoctor.availableTimings.map((slot) => {
                    const isBooked = bookedSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        className={`slot-btn ${timeSlot === slot ? 'selected' : ''}`}
                        onClick={() => setTimeSlot(slot)}
                        title={isBooked ? 'Already booked' : 'Available'}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-group">
                <label>Reason / Symptoms (optional)</label>
                <textarea
                  rows="2"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Brief description of your concern"
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedDoctor(null)}
                >
                  Close
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
