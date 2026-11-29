import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { Appointments } from './pages/Appointments'
import { CustomerNeeds } from './pages/CustomerNeeds'
import { Dashboard } from './pages/Dashboard'
import { ExperiencePortal } from './pages/ExperiencePortal'
import { NotFound } from './pages/NotFound'
import { ProductKnowledge } from './pages/ProductKnowledge'
import { ServiceRecords } from './pages/ServiceRecords'
import { CustomerProvider } from './customer/CustomerContext'
import { CustomerShell } from './customer/CustomerShell'
import { CustomerAppointment } from './customer/pages/Appointment'
import { AppointmentResult } from './customer/pages/AppointmentResult'
import { Diagnosis } from './customer/pages/Diagnosis'
import { CustomerHome } from './customer/pages/Home'
import { MyNeeds } from './customer/pages/MyNeeds'
import { CustomerResult } from './customer/pages/Result'
import { Support } from './customer/pages/Support'

const workspace = (page: React.ReactNode) => <AppShell>{page}</AppShell>

export function App() {
  return <Routes>
    <Route path="/" element={<ExperiencePortal />} />
    <Route path="/advisor" element={<Navigate to="/advisor/dashboard" replace />} />
    <Route path="/advisor/dashboard" element={workspace(<Dashboard />)} />
    <Route path="/advisor/appointments" element={workspace(<Appointments />)} />
    <Route path="/advisor/customers" element={workspace(<CustomerNeeds />)} />
    <Route path="/advisor/products" element={workspace(<ProductKnowledge />)} />
    <Route path="/advisor/records" element={workspace(<ServiceRecords />)} />
    <Route path="/customer" element={<CustomerProvider><CustomerShell /></CustomerProvider>}>
      <Route index element={<CustomerHome />} />
      <Route path="diagnosis" element={<Diagnosis />} />
      <Route path="result" element={<CustomerResult />} />
      <Route path="appointment" element={<CustomerAppointment />} />
      <Route path="appointment/result" element={<AppointmentResult />} />
      <Route path="my-needs" element={<MyNeeds />} />
      <Route path="support" element={<Support />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>
}
