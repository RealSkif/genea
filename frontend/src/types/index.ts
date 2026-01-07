export interface Village {
    id: string;
    name: string;
    latitude?: number | null;
    longitude?: number | null;
    created_at: string;
    updated_at: string;
}

export interface Household {
    id: string;
    number: string;
    village_id: string;
    village_name?: string;
    created_at: string;
    updated_at: string;
}

export interface GenealogyDocument {
    id: string;
    title: string;
    type: string;
    description?: string;
    date?: string;
    created_at: string;
    updated_at: string;
}

export interface Person {
    id: string;
    first_name: string;
    last_name: string;
    middle_name?: string;
    birth_year?: number;
    gender?: string;
    mother_id?: string;
    father_id?: string;
    created_at: string;
    updated_at: string;
}

export interface DocumentType {
    id: string;
    name: string;
    description?: string;
    created_at: string;
    updated_at: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
}
