import * as ExpoLocation from 'expo-location';
import { Location, ServiceResponse } from '../types';

/**
 * LocationService - Servicio para manejar la geolocalización
 * Encapsula la lógica de permisos y obtención de coordenadas
 */
class LocationService {
  /**
   * Solicita permisos de ubicación al usuario
   */
  async requestPermissions(): Promise<ServiceResponse<boolean>> {
    try {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        return {
          success: false,
          error: 'Permiso de ubicación denegado',
        };
      }

      return { success: true, data: true };
    } catch (error) {
      return {
        success: false,
        error: `Error al solicitar permisos: ${error}`,
      };
    }
  }

  /**
   * Verifica si los permisos de ubicación están otorgados
   */
  async hasPermissions(): Promise<boolean> {
    try {
      const { status } = await ExpoLocation.getForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error checking location permissions:', error);
      return false;
    }
  }

  /**
   * Obtiene la ubicación actual del dispositivo
   */
  async getCurrentLocation(): Promise<ServiceResponse<Location>> {
    try {
      // Verificar permisos
      const hasPermission = await this.hasPermissions();

      if (!hasPermission) {
        const permissionResponse = await this.requestPermissions();
        if (!permissionResponse.success) {
          return {
            success: false,
            error: permissionResponse.error,
          };
        }
      }

      // Obtener ubicación
      const location = await ExpoLocation.getCurrentPositionAsync({
        accuracy: ExpoLocation.Accuracy.Balanced,
      });

      const locationData: Location = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: location.timestamp,
      };

      return { success: true, data: locationData };
    } catch (error) {
      return {
        success: false,
        error: `Error al obtener ubicación: ${error}`,
      };
    }
  }

  /**
   * Convierte coordenadas a una dirección legible (si está disponible)
   */
  async reverseGeocode(latitude: number, longitude: number): Promise<ServiceResponse<string>> {
    try {
      const addresses = await ExpoLocation.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (addresses.length > 0) {
        const address = addresses[0];
        const addressString = [address.street, address.city, address.region, address.country]
          .filter(Boolean)
          .join(', ');

        return { success: true, data: addressString };
      }

      return {
        success: true,
        data: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
      };
    } catch (error) {
      return {
        success: false,
        error: `Error al obtener dirección: ${error}`,
      };
    }
  }
}

// Exportar una instancia única (Singleton pattern)
export default new LocationService();
