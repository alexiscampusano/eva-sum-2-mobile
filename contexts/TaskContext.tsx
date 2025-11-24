import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import ImageService from '../services/ImageService';
import StorageService from '../services/StorageService';
import { CreateTaskInput, Task } from '../types';
import { useAuth } from './AuthContext';

/**
 * TaskContext - Contexto para manejar las tareas del usuario
 * Implementa el patrón de Context API para gestión de estado global
 */

interface TaskContextType {
  tasks: Task[];
  isLoading: boolean;
  createTask: (input: CreateTaskInput) => Promise<{ success: boolean; error?: string }>;
  updateTask: (
    taskId: string,
    updates: Partial<Task>
  ) => Promise<{ success: boolean; error?: string }>;
  deleteTask: (taskId: string) => Promise<{ success: boolean; error?: string }>;
  toggleTaskCompletion: (taskId: string) => Promise<{ success: boolean; error?: string }>;
  refreshTasks: () => Promise<void>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

interface TaskProviderProps {
  children: ReactNode;
}

export const TaskProvider: React.FC<TaskProviderProps> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  /**
   * Carga las tareas del usuario cuando cambia el usuario autenticado
   */
  useEffect(() => {
    if (user) {
      loadUserTasks();
    } else {
      setTasks([]);
    }
  }, [user]);

  /**
   * Carga las tareas del usuario desde el almacenamiento
   */
  const loadUserTasks = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const tasksResponse = await StorageService.getUserTasks(user.id);

      if (tasksResponse.success && tasksResponse.data) {
        // Ordenar por fecha de creación (más recientes primero)
        const sortedTasks = tasksResponse.data.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setTasks(sortedTasks);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Refresca la lista de tareas
   */
  const refreshTasks = async () => {
    await loadUserTasks();
  };

  /**
   * Crea una nueva tarea
   */
  const createTask = async (
    input: CreateTaskInput
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return {
        success: false,
        error: 'Usuario no autenticado',
      };
    }

    try {
      // Validaciones
      if (!input.title.trim()) {
        return {
          success: false,
          error: 'El título es requerido',
        };
      }

      if (!input.imageUri) {
        return {
          success: false,
          error: 'La imagen es requerida',
        };
      }

      // Crear nueva tarea
      const newTask: Task = {
        id: `task_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        userId: user.id,
        title: input.title.trim(),
        imageUri: input.imageUri,
        location: input.location,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Guardar en storage
      const addTaskResponse = await StorageService.addTask(newTask);

      if (!addTaskResponse.success) {
        return {
          success: false,
          error: addTaskResponse.error,
        };
      }

      // Actualizar estado local
      setTasks((prevTasks) => [newTask, ...prevTasks]);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al crear tarea: ${error}`,
      };
    }
  };

  /**
   * Actualiza una tarea existente
   */
  const updateTask = async (
    taskId: string,
    updates: Partial<Task>
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const updateResponse = await StorageService.updateTask(taskId, updates);

      if (!updateResponse.success) {
        return {
          success: false,
          error: updateResponse.error,
        };
      }

      // Actualizar estado local
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === taskId ? { ...task, ...updates, updatedAt: new Date().toISOString() } : task
        )
      );

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al actualizar tarea: ${error}`,
      };
    }
  };

  /**
   * Elimina una tarea
   */
  const deleteTask = async (taskId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Obtener la tarea para eliminar su imagen
      const task = tasks.find((t) => t.id === taskId);

      if (task) {
        // Eliminar la imagen del sistema de archivos
        await ImageService.deleteImage(task.imageUri);
      }

      // Eliminar de storage
      const deleteResponse = await StorageService.deleteTask(taskId);

      if (!deleteResponse.success) {
        return {
          success: false,
          error: deleteResponse.error,
        };
      }

      // Actualizar estado local
      setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al eliminar tarea: ${error}`,
      };
    }
  };

  /**
   * Marca/desmarca una tarea como completada
   */
  const toggleTaskCompletion = async (
    taskId: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const task = tasks.find((t) => t.id === taskId);

      if (!task) {
        return {
          success: false,
          error: 'Tarea no encontrada',
        };
      }

      return updateTask(taskId, { completed: !task.completed });
    } catch (error) {
      return {
        success: false,
        error: `Error al actualizar estado de tarea: ${error}`,
      };
    }
  };

  const value: TaskContextType = {
    tasks,
    isLoading,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    refreshTasks,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

/**
 * Hook personalizado para usar el contexto de tareas
 */
export const useTasks = (): TaskContextType => {
  const context = useContext(TaskContext);

  if (context === undefined) {
    throw new Error('useTasks debe ser usado dentro de un TaskProvider');
  }

  return context;
};
