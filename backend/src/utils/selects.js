// Campos de usuario que se pueden devolver al cliente (nunca el password)
const PUBLIC_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  area: true,
  active: true,
  createdAt: true,
  updatedAt: true,
};

module.exports = { PUBLIC_USER_SELECT };
