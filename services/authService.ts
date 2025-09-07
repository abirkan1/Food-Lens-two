
import type { User } from '../types';

// WARNING: This is a mock authentication service using localStorage.
// It is NOT secure and should NOT be used in a production environment.
// It is for demonstration purposes only.

const USERS_KEY = 'food-lens-users';
const SESSION_KEY = 'food-lens-session';

// Helper to get users from localStorage
const getUsers = (): any[] => {
  try {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
  } catch (error) {
    console.error("Could not parse users from localStorage", error);
    return [];
  }
};

// Helper to save users to localStorage
const saveUsers = (users: any[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const signUp = async (email: string, password: string): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => { // Simulate network delay
      const users = getUsers();
      const existingUser = users.find(u => u.email === email);

      if (existingUser) {
        reject(new Error("An account with this email already exists."));
        return;
      }

      // In a real app, you would hash the password here.
      const newUser = { email, password };
      users.push(newUser);
      saveUsers(users);

      const userSession: User = { email };
      localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
      resolve(userSession);
    }, 500);
  });
};

export const login = async (email: string, password: string): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => { // Simulate network delay
      const users = getUsers();
      const user = users.find(u => u.email === email);

      if (!user || user.password !== password) {
        reject(new Error("Invalid email or password."));
        return;
      }
      
      const userSession: User = { email };
      localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
      resolve(userSession);
    }, 500);
  });
};

export const socialLogin = async (provider: 'google' | 'github' | 'facebook'): Promise<User> => {
    return new Promise((resolve) => {
        setTimeout(() => { // Simulate network/OAuth delay
            const mockEmail = `user.from.${provider}@example.com`;
            const userSession: User = { email: mockEmail };
            // In a real app, you would get user data from the provider
            // and might create a new user entry if they don't exist.
            localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
            resolve(userSession);
        }, 500);
    });
};

export const logout = (): void => {
  localStorage.removeItem(SESSION_KEY);
};

export const getCurrentUser = (): User | null => {
  try {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  } catch (error) {
    console.error("Could not parse session from localStorage", error);
    return null;
  }
};