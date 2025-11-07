const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface TopObject {
  object: string;
  complaints: number;
}

export interface PriorityDistribution {
  [key: string]: number;
}

export interface AspectFrequency {
  [key: string]: number;
}

export async function getTopObjects(limit: number = 5): Promise<TopObject[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/top_objects?limit=${limit}`);
    if (!response.ok) {
      throw new Error(`Ошибка ${response.status}: ${response.statusText}`);
    }
    return response.json();
  } catch (err) {
    if (err instanceof TypeError && err.message.includes('fetch')) {
      throw new Error(`Не удалось подключиться к серверу. Убедитесь, что бэкенд запущен на ${API_BASE_URL}`);
    }
    throw err;
  }
}

export async function getPriorityDistribution(): Promise<PriorityDistribution> {
  try {
    const response = await fetch(`${API_BASE_URL}/priority_distribution`);
    if (!response.ok) {
      throw new Error(`Ошибка ${response.status}: ${response.statusText}`);
    }
    return response.json();
  } catch (err) {
    if (err instanceof TypeError && err.message.includes('fetch')) {
      throw new Error(`Не удалось подключиться к серверу. Убедитесь, что бэкенд запущен на ${API_BASE_URL}`);
    }
    throw err;
  }
}

export async function getAspectFrequency(): Promise<AspectFrequency> {
  try {
    const response = await fetch(`${API_BASE_URL}/aspect_frequency`);
    if (!response.ok) {
      throw new Error(`Ошибка ${response.status}: ${response.statusText}`);
    }
    return response.json();
  } catch (err) {
    if (err instanceof TypeError && err.message.includes('fetch')) {
      throw new Error(`Не удалось подключиться к серверу. Убедитесь, что бэкенд запущен на ${API_BASE_URL}`);
    }
    throw err;
  }
}

