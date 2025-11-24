import { Directory, File as ExpoFile, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { ServiceResponse } from '../types';

/**
 * ImageService - Servicio para manejar la captura y almacenamiento de imágenes
 * Responsabilidad única: gestionar todo lo relacionado con imágenes
 */
class ImageService {
  private getImageDir(): Directory {
    return new Directory(Paths.document, 'task_images');
  }

  /**
   * Asegura que el directorio de imágenes exista
   */
  private async ensureImageDirectoryExists(): Promise<void> {
    const imageDir = this.getImageDir();
    if (!imageDir.exists) {
      await imageDir.create();
    }
  }

  /**
   * Solicita permisos de cámara
   */
  async requestCameraPermissions(): Promise<ServiceResponse<boolean>> {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        return {
          success: false,
          error: 'Permiso de cámara denegado',
        };
      }

      return { success: true, data: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al solicitar permisos de cámara: ${error}`,
      };
    }
  }

  /**
   * Solicita permisos de galería
   */
  async requestMediaLibraryPermissions(): Promise<ServiceResponse<boolean>> {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        return {
          success: false,
          error: 'Permiso de galería denegado',
        };
      }

      return { success: true, data: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al solicitar permisos de galería: ${error}`,
      };
    }
  }

  /**
   * Abre la cámara para capturar una foto
   */
  async takePicture(): Promise<ServiceResponse<string>> {
    try {
      // Solicitar permisos
      const permissionResponse = await this.requestCameraPermissions();
      if (!permissionResponse.success) {
        return {
          success: false,
          error: permissionResponse.error,
        };
      }

      // Abrir cámara
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7, // Optimizar tamaño de archivo
      });

      if (result.canceled) {
        return {
          success: false,
          error: 'Captura de foto cancelada',
        };
      }

      // Guardar la imagen localmente
      const savedImageUri = await this.saveImageLocally(result.assets[0].uri);

      if (!savedImageUri.success) {
        return savedImageUri;
      }

      return { success: true, data: savedImageUri.data! };
    } catch (error) {
      return {
        success: false,
        error: `Error al capturar foto: ${error}`,
      };
    }
  }

  /**
   * Abre la galería para seleccionar una foto
   */
  async pickImage(): Promise<ServiceResponse<string>> {
    try {
      // Solicitar permisos
      const permissionResponse = await this.requestMediaLibraryPermissions();
      if (!permissionResponse.success) {
        return {
          success: false,
          error: permissionResponse.error,
        };
      }

      // Abrir galería
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (result.canceled) {
        return {
          success: false,
          error: 'Selección de imagen cancelada',
        };
      }

      // Guardar la imagen localmente
      const savedImageUri = await this.saveImageLocally(result.assets[0].uri);

      if (!savedImageUri.success) {
        return savedImageUri;
      }

      return { success: true, data: savedImageUri.data! };
    } catch (error) {
      return {
        success: false,
        error: `Error al seleccionar imagen: ${error}`,
      };
    }
  }

  /**
   * Guarda una imagen en el sistema de archivos local
   */
  private async saveImageLocally(sourceUri: string): Promise<ServiceResponse<string>> {
    try {
      await this.ensureImageDirectoryExists();

      // Generar nombre único para la imagen
      const fileName = `task_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
      const imageDir = this.getImageDir();
      const destinationFile = new ExpoFile(imageDir, fileName);

      // Copiar la imagen al directorio de la app
      const sourceFile = new ExpoFile(sourceUri);
      await sourceFile.copy(destinationFile);

      return { success: true, data: destinationFile.uri };
    } catch (error) {
      return {
        success: false,
        error: `Error al guardar imagen: ${error}`,
      };
    }
  }

  /**
   * Elimina una imagen del sistema de archivos
   */
  async deleteImage(imageUri: string): Promise<ServiceResponse<void>> {
    try {
      const file = new ExpoFile(imageUri);

      if (file.exists) {
        await file.delete();
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al eliminar imagen: ${error}`,
      };
    }
  }

  /**
   * Obtiene información de una imagen
   */
  async getImageInfo(imageUri: string): Promise<ServiceResponse<boolean>> {
    try {
      const file = new ExpoFile(imageUri);
      return { success: true, data: file.exists };
    } catch (error) {
      return {
        success: false,
        error: `Error al obtener info de imagen: ${error}`,
      };
    }
  }
}

// Exportar una instancia única (Singleton pattern)
export default new ImageService();
