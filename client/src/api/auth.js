import client from './client';

export const register = (name, email, password, upi_id) => {
    return client.post('/auth/register', { name, email, password, upi_id });
};

export const updateProfile = (name, upi_id) => {
    return client.put('/auth/profile', { name, upi_id });
};
export const login = (email, password) =>
    client.post('/auth/login', { email, password });
