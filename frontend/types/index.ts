export type Role = 'ADMIN' | 'STAFF';

export interface User {
    id: number;
    email: string;
    name?: string | null;
    role: Role;
    createdAt: string;
}

export interface Company {
    id: number;
    name: string;
    products?: Product[];
    createdAt: string;
}

export interface Product {
    id: number;
    sku: string;
    name: string;
    price: number | string;
    date: string;
    companyId: number;
    company?: Company;
}