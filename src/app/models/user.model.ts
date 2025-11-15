export interface User {
    id: number;
    username: string;
    email: string;
    password: string;
    createdAt: string; // ISO string stored in localStorage
}