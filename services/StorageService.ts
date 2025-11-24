import AsyncStorage from '@react-native-async-storage/async-storage';
import { ServiceResponse, StorageKeys, Task, User } from '../types';

/**
 * StorageService - Servicio para manejar la persistencia de datos
 * Siguiendo el principio de Single Responsibility (SOLID)
 */
class StorageService {
  /**
   * Guarda un valor en AsyncStorage
   */
  private async saveItem<T>(key: string, value: T): Promise<ServiceResponse<void>> {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al guardar ${key}: ${error}`,
      };
    }
  }

  /**
   * Obtiene un valor de AsyncStorage
   */
  private async getItem<T>(key: string): Promise<ServiceResponse<T>> {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      if (jsonValue === null) {
        return { success: true, data: undefined };
      }
      const data = JSON.parse(jsonValue) as T;
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: `Error al obtener ${key}: ${error}`,
      };
    }
  }

  /**
   * Elimina un valor de AsyncStorage
   */
  private async removeItem(key: string): Promise<ServiceResponse<void>> {
    try {
      await AsyncStorage.removeItem(key);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al eliminar ${key}: ${error}`,
      };
    }
  }

  // === User Methods ===

  /**
   * Obtiene todos los usuarios registrados
   */
  async getUsers(): Promise<ServiceResponse<User[]>> {
    const response = await this.getItem<User[]>(StorageKeys.USERS);
    if (response.success && !response.data) {
      return { success: true, data: [] };
    }
    return response;
  }

  /**
   * Guarda la lista de usuarios
   */
  async saveUsers(users: User[]): Promise<ServiceResponse<void>> {
    return this.saveItem(StorageKeys.USERS, users);
  }

  /**
   * Agrega un nuevo usuario
   */
  async addUser(user: User): Promise<ServiceResponse<User>> {
    const usersResponse = await this.getUsers();
    if (!usersResponse.success) {
      return { success: false, error: usersResponse.error };
    }

    const users = usersResponse.data || [];

    // Verificar si el usuario ya existe
    if (users.some((u) => u.username === user.username)) {
      return { success: false, error: 'El nombre de usuario ya existe' };
    }

    users.push(user);
    const saveResponse = await this.saveUsers(users);

    if (!saveResponse.success) {
      return { success: false, error: saveResponse.error };
    }

    return { success: true, data: user };
  }

  /**
   * Busca un usuario por username
   */
  async findUserByUsername(username: string): Promise<ServiceResponse<User | undefined>> {
    const usersResponse = await this.getUsers();
    if (!usersResponse.success) {
      return { success: false, error: usersResponse.error };
    }

    const user = usersResponse.data?.find((u) => u.username === username);
    return { success: true, data: user };
  }

  // === Task Methods ===

  /**
   * Obtiene todas las tareas
   */
  async getTasks(): Promise<ServiceResponse<Task[]>> {
    const response = await this.getItem<Task[]>(StorageKeys.TASKS);
    if (response.success && !response.data) {
      return { success: true, data: [] };
    }
    return response;
  }

  /**
   * Guarda la lista de tareas
   */
  async saveTasks(tasks: Task[]): Promise<ServiceResponse<void>> {
    return this.saveItem(StorageKeys.TASKS, tasks);
  }

  /**
   * Obtiene las tareas de un usuario específico
   */
  async getUserTasks(userId: string): Promise<ServiceResponse<Task[]>> {
    const tasksResponse = await this.getTasks();
    if (!tasksResponse.success) {
      return { success: false, error: tasksResponse.error };
    }

    const userTasks = tasksResponse.data?.filter((task) => task.userId === userId) || [];
    return { success: true, data: userTasks };
  }

  /**
   * Agrega una nueva tarea
   */
  async addTask(task: Task): Promise<ServiceResponse<Task>> {
    const tasksResponse = await this.getTasks();
    if (!tasksResponse.success) {
      return { success: false, error: tasksResponse.error };
    }

    const tasks = tasksResponse.data || [];
    tasks.push(task);

    const saveResponse = await this.saveTasks(tasks);
    if (!saveResponse.success) {
      return { success: false, error: saveResponse.error };
    }

    return { success: true, data: task };
  }

  /**
   * Actualiza una tarea existente
   */
  async updateTask(taskId: string, updates: Partial<Task>): Promise<ServiceResponse<Task>> {
    const tasksResponse = await this.getTasks();
    if (!tasksResponse.success) {
      return { success: false, error: tasksResponse.error };
    }

    const tasks = tasksResponse.data || [];
    const taskIndex = tasks.findIndex((t) => t.id === taskId);

    if (taskIndex === -1) {
      return { success: false, error: 'Tarea no encontrada' };
    }

    tasks[taskIndex] = { ...tasks[taskIndex], ...updates, updatedAt: new Date().toISOString() };

    const saveResponse = await this.saveTasks(tasks);
    if (!saveResponse.success) {
      return { success: false, error: saveResponse.error };
    }

    return { success: true, data: tasks[taskIndex] };
  }

  /**
   * Elimina una tarea
   */
  async deleteTask(taskId: string): Promise<ServiceResponse<void>> {
    const tasksResponse = await this.getTasks();
    if (!tasksResponse.success) {
      return { success: false, error: tasksResponse.error };
    }

    const tasks = tasksResponse.data || [];
    const filteredTasks = tasks.filter((t) => t.id !== taskId);

    return this.saveTasks(filteredTasks);
  }

  // === Current User Methods ===

  /**
   * Guarda el usuario actual en sesión
   */
  async saveCurrentUser(userId: string): Promise<ServiceResponse<void>> {
    return this.saveItem(StorageKeys.CURRENT_USER, userId);
  }

  /**
   * Obtiene el ID del usuario actual
   */
  async getCurrentUserId(): Promise<ServiceResponse<string | undefined>> {
    return this.getItem<string>(StorageKeys.CURRENT_USER);
  }

  /**
   * Elimina la sesión del usuario actual
   */
  async clearCurrentUser(): Promise<ServiceResponse<void>> {
    return this.removeItem(StorageKeys.CURRENT_USER);
  }
}

// Exportar una instancia única (Singleton pattern)
export default new StorageService();
