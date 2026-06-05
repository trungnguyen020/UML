export const ROLE_KEYS = {
  ADMIN: 'admin',
  DIEU_HANH: 'dieuhanh',
  THU_NGAN: 'thungan',
  BAO_VE: 'baove',
  GIAM_SAT: 'giamsat',
};

const normalizeRole = (value) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export const getRoleKeyFromValue = (value) => {
  const role = normalizeRole(value);
  if (role === 'admin') return ROLE_KEYS.ADMIN;
  if (role === 'dieu hanh' || role === 'dieuhanh') return ROLE_KEYS.DIEU_HANH;
  if (role === 'thu ngan' || role === 'thungan') return ROLE_KEYS.THU_NGAN;
  if (role === 'bao ve' || role === 'baove') return ROLE_KEYS.BAO_VE;
  if (role === 'giam sat' || role === 'giamsat') return ROLE_KEYS.GIAM_SAT;
  return '';
};

export const getUserRoleKey = (user) => getRoleKeyFromValue(user?.VaiTro);

export const hasRole = (user, allowedRoleKeys = []) => {
  const roleKey = getUserRoleKey(user);
  return allowedRoleKeys.includes(roleKey);
};
