import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [todayStr] = useState(() => new Date().toISOString().split('T')[0]);

  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({
    doctorId: '',
    date: todayStr,
    timeSlot: '09:00',
    visitType: 'in-person',
  });
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/doctors`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const list = res.data?.data || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable) || list[0];
        if (firstAvailable) {
          setFormData((prev) => ({ ...prev, doctorId: firstAvailable._id }));
        }
      } catch (err) {
        setErrorMsg(err.response?.data?.message || 'Failed to load doctors');
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, [token]);

  const selectedDoctor = doctors.find((d) => d._id === formData.doctorId);
  const payableFee = selectedDoctor
    ? formData.visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/appointments`,
        {
          doctorId: formData.doctorId,
          date: formData.date,
          timeSlot: formData.timeSlot,
          visitType: formData.visitType,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const apptNo = res.data?.data?.appointmentNo;
      setSuccessMsg(`Appointment booked! No: ${apptNo}`);
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      setErrorMsg(
        Array.isArray(serverMsg) ? serverMsg.join(', ') : serverMsg || 'Booking failed'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h1>Book Appointment</h1>
        {loadingDoctors && <p className="loading-text">Loading doctors...</p>}
        {successMsg && <div className="alert-success">{successMsg}</div>}
        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="form-field">
            <span>Doctor</span>
            <select
              name="doctorId"
              value={formData.doctorId}
              onChange={handleChange}
              required
            >
              <option value="">-- Select Doctor --</option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Date</span>
            <input
              type="date"
              name="date"
              min={todayStr}
              value={formData.date}
              onChange={handleChange}
              required
            />
          </label>

          <label className="form-field">
            <span>Time Slot</span>
            <select
              name="timeSlot"
              value={formData.timeSlot}
              onChange={handleChange}
              required
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Visit Type</span>
            <select
              name="visitType"
              value={formData.visitType}
              onChange={handleChange}
              required
            >
              <option value="in-person">in-person</option>
              <option value="video">video (20% off)</option>
            </select>
          </label>

          <div className="fee-banner">Payable fee: ₹{payableFee}</div>

          <button type="submit" className="btn-primary" disabled={submitting || !formData.doctorId}>
            {submitting ? 'Booking...' : 'Book Appointment'}
          </button>
        </form>
      </div>
    </div>
  );
}
