export const authorize = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.user) {
      const error = new Error('Authentication required');
      error.statusCode = 401;
      return next(error);
    }

    // Administrators bypass all permission restrictions
    if (req.user.role === 'ADMIN') {
      return next();
    }

    const hasRequiredPermission = req.user.permissions?.includes(requiredPermission);

    if (!hasRequiredPermission) {
      const error = new Error('Forbidden: You do not have permission to execute this operation');
      error.statusCode = 403;
      return next(error);
    }

    next();
  };
};

export default authorize;
