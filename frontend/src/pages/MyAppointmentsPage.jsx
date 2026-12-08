import AppointmentCard from '../components/AppointmentCard';

const dummyAppointments = [
  {
    appointmentNo: 'MS1700000000001',
    doctorName: 'Dr. Priya Shah',
    date: '2026-12-15T00:00:00.000Z',
    timeSlot: '10:00',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
  {
    appointmentNo: 'MS1700000000002',
    doctorName: 'Dr. Amit Patel',
    date: '2026-12-12T00:00:00.000Z',
    timeSlot: '11:30',
    visitType: 'in-person',
    status: 'completed',
    fee: 300,
  },
];

export default function MyAppointmentsPage() {
  const handleDummyCancel = (appointmentNo) => {
    console.log('Cancel clicked for:', appointmentNo);
  };

  return (
    <div className="page-container">
      <h1>My Appointments</h1>
      <div className="appointments-grid">
        {dummyAppointments.map((appt) => (
          <AppointmentCard
            key={appt.appointmentNo}
            {...appt}
            onCancel={handleDummyCancel}
          />
        ))}
      </div>
    </div>
  );
}
