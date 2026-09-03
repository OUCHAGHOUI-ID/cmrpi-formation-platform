import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import AdminLayout from '../layouts/AdminLayout';
import ApprenantLayout from '../layouts/ApprenantLayout';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ProfilePage from '../pages/ProfilePage';
import Home from '../pages/Home';
import FormationDetails from '../pages/FormationDetails';
import FormationRegistrationStep from '../pages/FormationRegistrationStep';
import FormationRegistrationConfirmation from '../pages/FormationRegistrationConfirmation';
import PaymentPage from '../pages/PaymentPage';
import RegistrationConfirmation from '../pages/RegistrationConfirmation';
import DashboardPage from '../pages/admin/dashboard';
import About from '../pages/About';
import Contact from '../pages/Contact';
import ParametresPage from '../pages/admin/parametres';
import UsersPage from '../pages/admin/users';
import AdminCategoriesPage from '../pages/admin/categories';
import CategoriesPage from '../pages/Categories';
import AdminFormationsPage from '../pages/admin/formations';
import PublicFormationsPage from '../pages/Formations';
import AdminSearchResults from '../pages/admin/SearchResults';
import SearchResults from '../pages/SearchResults';
import SessionsPage from '../pages/admin/sessions';
import RegistrationsPage from '../pages/admin/registrations';
import PaymentsPage from '../pages/admin/payments';
import BankTransfersAdminPage from '../pages/admin/bankTransfers';
import CertificatesPage from '../pages/admin/certificates';
import DocumentsPage from '../pages/admin/documents';
import NotificationsPage from '../pages/admin/notifications';
import ActualitesPage from '../pages/admin/actualites';
import TemoignagesAdminPage from '../pages/admin/temoignages';
import ActualiteDetail from '../pages/ActualiteDetail';
import Actualites from '../pages/Actualites';
import Forbidden from '../pages/Forbidden';
import DashboardApprenant from '../pages/apprenant/Dashboard';
import ProfileApprenant from '../pages/apprenant/Profile';
import FormationsApprenant from '../pages/apprenant/Formations';
import SessionsApprenant from '../pages/apprenant/Sessions';
import InscriptionsApprenant from '../pages/apprenant/Inscriptions';
import PaiementsApprenant from '../pages/apprenant/Paiements';
import CertificatsApprenant from '../pages/apprenant/Certificats';
import DocumentsApprenant from '../pages/apprenant/Documents';
import NotificationsApprenant from '../pages/apprenant/Notifications';
import ParametresApprenant from '../pages/apprenant/Parametres';
import TemoignagesApprenant from '../pages/apprenant/Temoignages';
import PrivateRoute from './PrivateRoute';
import AdminRoute from './AdminRoute';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<PrivateRoute />}>
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="/admin" element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="formations" element={<AdminFormationsPage />} />
          <Route path="search" element={<AdminSearchResults />} />
          <Route path="sessions" element={<SessionsPage />} />
          <Route path="registrations" element={<RegistrationsPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="bank-transfers" element={<BankTransfersAdminPage />} />
          <Route path="certificates" element={<CertificatesPage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="temoignages" element={<TemoignagesAdminPage />} />
          <Route path="actualites" element={<ActualitesPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="parametres" element={<ParametresPage />} />
        </Route>
      </Route>
      <Route path="/403" element={<Forbidden />} />

      <Route path="/apprenant" element={<PrivateRoute />}>
        <Route element={<ApprenantLayout />}>
          <Route index element={<Navigate to="/apprenant/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardApprenant />} />
          <Route path="profile" element={<ProfileApprenant />} />
          <Route path="formations" element={<FormationsApprenant />} />
          <Route path="search" element={<SearchResults />} />
          <Route path="sessions" element={<SessionsApprenant />} />
          <Route path="inscriptions" element={<InscriptionsApprenant />} />
          <Route path="paiements" element={<PaiementsApprenant />} />
          <Route path="certificats" element={<CertificatsApprenant />} />
          <Route path="documents" element={<DocumentsApprenant />} />
          <Route path="notifications" element={<NotificationsApprenant />} />
          <Route path="parametres" element={<ParametresApprenant />} />
        </Route>
      </Route>

      <Route path="/learner" element={<PrivateRoute />}>
        <Route element={<ApprenantLayout />}>
          <Route path="parametres" element={<ParametresApprenant />} />
        </Route>
      </Route>

      <Route element={<PrivateRoute />}>
        <Route element={<ApprenantLayout />}>
          <Route path="/temoignages" element={<TemoignagesApprenant />} />
        </Route>
      </Route>

      <Route path="/categories" element={<CategoriesPage />} />
      <Route path="/formations" element={<PublicFormationsPage />} />
      <Route path="/formations/:id" element={<FormationDetails />} />
      <Route path="/formations/:id/inscription" element={<FormationRegistrationStep />} />
      <Route path="/formations/:id/inscription/confirmation" element={<FormationRegistrationConfirmation />} />
      <Route path="/payment/:registrationId" element={<PaymentPage />} />
      <Route path="/inscription/confirmation/:registrationId" element={<RegistrationConfirmation />} />
      <Route path="/registration-confirmation/:registrationId" element={<RegistrationConfirmation />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/actualites" element={<Actualites />} />
      <Route path="/actualites/:id" element={<ActualiteDetail />} />
      <Route path="/" element={<Home />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
