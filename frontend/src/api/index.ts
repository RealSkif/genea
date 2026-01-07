import axios from 'axios';
import type { Village, GenealogyDocument, Household, Person } from '../types';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Villages
export const getVillages = () => api.get<Village[]>('/villages').then(res => res.data);
export const getVillage = (id: string) => api.get<Village>(`/villages/${id}`).then(res => res.data);
export const getVillageDocuments = (id: string) => api.get<GenealogyDocument[]>(`/villages/${id}/documents`).then(res => res.data);
export const getVillageHouseholds = (id: string) => api.get<Household[]>(`/villages/${id}/households`).then(res => res.data);
export const getVillagePeople = (id: string) => api.get<Person[]>(`/villages/${id}/people`).then(res => res.data);
export const createVillage = (data: Partial<Village>) => api.post<Village>('/villages', data).then(res => res.data);
export const updateVillage = (id: string, data: Partial<Village>) => api.put<Village>(`/villages/${id}`, data).then(res => res.data);
export const deleteVillage = (id: string) => api.delete(`/villages/${id}`);

// Documents
export const getDocuments = () => api.get<GenealogyDocument[]>('/documents').then(res => res.data);
export const getDocument = (id: string) => api.get<GenealogyDocument>(`/documents/${id}`).then(res => res.data);
export const getDocumentVillages = (id: string) => api.get<Village[]>(`/documents/${id}/villages`).then(res => res.data);
export const getDocumentPeople = (id: string) => api.get<Person[]>(`/documents/${id}/people`).then(res => res.data);
export const createDocument = (data: Partial<GenealogyDocument>) => api.post<GenealogyDocument>('/documents', data).then(res => res.data);
export const updateDocument = (id: string, data: Partial<GenealogyDocument>) => api.put<GenealogyDocument>(`/documents/${id}`, data).then(res => res.data);
export const deleteDocument = (id: string) => api.delete(`/documents/${id}`);

// Households
export const getHouseholds = () => api.get<Household[]>('/households').then(res => res.data);
export const getHousehold = (id: string) => api.get<Household>(`/households/${id}`).then(res => res.data);
export const getHouseholdPeople = (id: string) => api.get<Person[]>(`/households/${id}/people`).then(res => res.data);
export const createHousehold = (data: Partial<Household>) => api.post<Household>('/households', data).then(res => res.data);
export const updateHousehold = (id: string, data: Partial<Household>) => api.put<Household>(`/households/${id}`, data).then(res => res.data);
export const deleteHousehold = (id: string) => api.delete(`/households/${id}`);

// People
export const getPeople = () => api.get<Person[]>('/people').then(res => res.data);
export const getPerson = (id: string) => api.get<Person>(`/people/${id}`).then(res => res.data);
export const getPersonVillages = (id: string) => api.get<Village[]>(`/people/${id}/villages`).then(res => res.data);
export const getPersonDocuments = (id: string) => api.get<GenealogyDocument[]>(`/people/${id}/documents`).then(res => res.data);
export const createPerson = (data: Partial<Person>) => api.post<Person>('/people', data).then(res => res.data);
export const updatePerson = (id: string, data: Partial<Person>) => api.put<Person>(`/people/${id}`, data).then(res => res.data);
export const deletePerson = (id: string) => api.delete(`/people/${id}`);



export default api;
