export type UserRole = 'ADMIN' | 'QA_MANAGER' | 'PRODUCTION_MANAGER' | 'OPERATOR' | 'AUDITOR';

export interface User {
    id: number;
    username: string;
    role: UserRole;
    name: string;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean; // Para verificar token inicial
}
