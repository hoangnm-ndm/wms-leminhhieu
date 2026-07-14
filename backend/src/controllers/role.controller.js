import roleService from '../services/role.service.js';

export const getRoles = async (req, res, next) => {
  try {
    const roles = await roleService.getAllRoles();
    res.status(200).json(roles);
  } catch (error) {
    next(error);
  }
};

export default { getRoles };
