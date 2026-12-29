import { faker } from '@faker-js/faker';
import { UserData } from '../types/user.types';

export const generateUserData = (): UserData => {
  return {
    username: `qa_${faker.string.alphanumeric(16).toLowerCase()}`,
    email: faker.internet.email(),
    password: faker.internet.password({ length: 8 }),
  };
};
