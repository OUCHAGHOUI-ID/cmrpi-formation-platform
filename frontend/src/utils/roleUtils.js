export function getDashboardPath(roleName) {
  const normalized = (roleName || '').toLowerCase();

  if (normalized.includes('admin') || normalized.includes('administrateur')) {
    return '/admin/dashboard';
  }
  if (normalized.includes('étudiant') || normalized.includes('etudiant') || normalized.includes('apprenant')) {
    return '/apprenant/dashboard';
  }
  if (normalized.includes('formateur') || normalized.includes('entreprise')) {
    return '/apprenant/dashboard';
  }

  return '/';
}

export function isAdminRole(roleName) {
  const normalized = (roleName || '').toLowerCase();
  return normalized.includes('admin') || normalized.includes('administrateur');
}
