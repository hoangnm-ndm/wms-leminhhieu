import roleRepository from '../repositories/role.repository.js';

export const getAllRoles = async () => {
  return roleRepository.findAll();
};

export default { getAllRoles };
