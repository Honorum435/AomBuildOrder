import { GodsMap, ApiBuildOrder, CustomBuildOrder } from './types';

export const API_URL = 'http://localhost:3001';

export async function fetchGods(): Promise<GodsMap> {
  const r = await fetch(`${API_URL}/gods`);
  return r.json();
}

export async function fetchBuildOrders(god: string): Promise<ApiBuildOrder[]> {
  const r = await fetch(`${API_URL}/build-orders/${encodeURIComponent(god)}`);
  const data = await r.json();
  return data.buildOrders || [];
}

export async function fetchCustomBuildOrders(): Promise<CustomBuildOrder[]> {
  const r = await fetch(`${API_URL}/build-orders/custom`);
  const data = await r.json();
  return data.buildOrders || [];
}

export async function createCustomBuildOrder(payload: {
  god: string;
  strategy: string;
  ages: Record<string, string[]>;
  notes: string[];
  strongVs: string[];
  weakVs: string[];
}): Promise<void> {
  const res = await fetch(`${API_URL}/build-orders/custom`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Error al crear la build order.');
  }
}

export async function deleteCustomBuildOrder(id: number): Promise<void> {
  await fetch(`${API_URL}/build-orders/custom/${id}`, { method: 'DELETE' });
}
