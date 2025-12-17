const getEnv = (key: string, defaultValue: string) => {
    // @ts-ignore
    return import.meta.env[key] || defaultValue;
};

export const config = {
    API_URL: getEnv('VITE_API_URL', 'http://localhost:5000/api'),
    SOCKET_URL: getEnv('VITE_API_URL', 'http://localhost:5000').replace('/api', ''),
};
