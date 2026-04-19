export type UserRole = 'student' | 'supervisor' | 'coordinator' | 'panel';

export interface User {
    id: number;
    name: string;
    email: string;
    password: string;
    role: UserRole;
}


