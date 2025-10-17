const UserDAO = require('../dao/UserDAO');
const userDAO = new UserDAO();

const checkUserBlocked = (req, res, next) => {
  const userDataHeader = req.headers['x-user-data'];

  if (!userDataHeader) return next();

  try {
    if (typeof userDAO.loadUsers === 'function') {
      userDAO.loadUsers();
    }

    const userData = JSON.parse(userDataHeader);
    const user = userDAO.getUser(userData.id);

    if (user && user.blocked) {
      return res.status(403).json({
        message: "Vaš nalog je blokiran i ne možete izvršavati akcije. Kontaktirajte administratora.",
        blocked: true
      });
    }

    next();
  } catch (error) {
    next();
  }
};

module.exports = checkUserBlocked;
