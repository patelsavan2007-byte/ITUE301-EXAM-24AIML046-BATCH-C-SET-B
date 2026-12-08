const colorMap = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const formatted = new Date(date).toLocaleDateString('en-GB');
  const badgeColor = colorMap[status] || 'grey';

  return (
    <div className="card appointment-card">
      <div className="appointment-card-header">
        <span className="appointment-no">{appointmentNo}</span>
        {visitType === 'video' && <span className="video-tag">VIDEO</span>}
      </div>

      <div>
        <strong>Doctor:</strong> {doctorName}
      </div>
      <div>
        <strong>Date:</strong> {formatted}
      </div>
      <div>
        <strong>Time Slot:</strong> {timeSlot}
      </div>
      <div>
        <strong>Visit Type:</strong> {visitType}
      </div>
      <div>
        <strong>Fee:</strong> ₹{fee}
      </div>

      <div>
        <span
          style={{
            backgroundColor: badgeColor,
            color: 'white',
            padding: '0.25rem 0.65rem',
            borderRadius: '999px',
            fontSize: '0.8rem',
            fontWeight: 600,
            display: 'inline-block',
          }}
        >
          {status}
        </span>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn-danger"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
