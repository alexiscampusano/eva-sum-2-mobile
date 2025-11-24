import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { CustomButton } from '../../components/ui/CustomButton';
import { CustomInput } from '../../components/ui/CustomInput';
import { useTasks } from '../../contexts/TaskContext';
import ImageService from '../../services/ImageService';
import LocationService from '../../services/LocationService';
import { Location } from '../../types';

/**
 * CreateTaskScreen - Pantalla para crear una nueva tarea
 */

export default function CreateTaskScreen() {
  const [title, setTitle] = useState('');
  const [imageUri, setImageUri] = useState('');
  const [location, setLocation] = useState<Location | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const { createTask } = useTasks();

  // Obtener ubicación al cargar la pantalla
  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    setLoadingLocation(true);
    const response = await LocationService.getCurrentLocation();
    setLoadingLocation(false);

    if (response.success && response.data) {
      setLocation(response.data);
    } else {
      Toast.show({
        type: 'error',
        text1: 'No se pudo obtener ubicación',
        text2: response.error,
      });
    }
  };

  const handleTakePicture = async () => {
    const response = await ImageService.takePicture();

    if (response.success && response.data) {
      setImageUri(response.data);
    } else if (response.error && !response.error.includes('cancelada')) {
      Toast.show({
        type: 'error',
        text1: 'Error al capturar foto',
        text2: response.error,
      });
    }
  };

  const handlePickImage = async () => {
    const response = await ImageService.pickImage();

    if (response.success && response.data) {
      setImageUri(response.data);
    } else if (response.error && !response.error.includes('cancelada')) {
      Toast.show({
        type: 'error',
        text1: 'Error al seleccionar imagen',
        text2: response.error,
      });
    }
  };

  const handleSelectImage = () => {
    // Por ahora se abre directamente la cámara, puedes agregar un modal custom si lo deseas
    handleTakePicture();
  };

  const handleCreateTask = async () => {
    // Validaciones
    if (!title.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Título requerido',
        text2: 'Debes ingresar un título para la tarea',
      });
      return;
    }

    if (!imageUri) {
      Toast.show({
        type: 'error',
        text1: 'Imagen requerida',
        text2: 'Debes agregar una imagen a la tarea',
      });
      return;
    }

    if (!location) {
      Toast.show({
        type: 'error',
        text1: 'Ubicación requerida',
        text2: 'Presiona "Obtener Ubicación" primero',
      });
      return;
    }

    setLoading(true);
    const response = await createTask({
      title: title.trim(),
      imageUri,
      location,
    });
    setLoading(false);

    if (response.success) {
      Toast.show({
        type: 'success',
        text1: 'Tarea creada',
      });
      setTimeout(() => router.back(), 800);
    } else {
      Toast.show({
        type: 'error',
        text1: 'Error al crear tarea',
        text2: response.error,
      });
    }
  };

  const formatLocation = () => {
    if (!location) return 'Ubicación no disponible';
    return `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#007AFF" />
            </TouchableOpacity>
            <Text style={styles.title}>Nueva Tarea</Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Title Input */}
            <CustomInput
              label="Título de la tarea"
              placeholder="¿Qué necesitas hacer?"
              value={title}
              onChangeText={setTitle}
              autoFocus
            />

            {/* Image Section */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Foto de la tarea</Text>
              {imageUri ? (
                <View style={styles.imageContainer}>
                  <Image source={{ uri: imageUri }} style={styles.image} />
                  <TouchableOpacity style={styles.changeImageButton} onPress={handleSelectImage}>
                    <Text style={styles.changeImageText}>Cambiar Imagen</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.imageOptionsContainer}>
                  <TouchableOpacity style={styles.imageOptionButton} onPress={handleTakePicture}>
                    <Ionicons name="camera-outline" size={40} color="#007AFF" />
                    <Text style={styles.imageOptionText}>Tomar Foto</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.imageOptionButton} onPress={handlePickImage}>
                    <Ionicons name="images-outline" size={40} color="#007AFF" />
                    <Text style={styles.imageOptionText}>Galería</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Location Section */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Ubicación</Text>
              <View style={styles.locationContainer}>
                <Ionicons name="location-outline" size={24} color={location ? '#007AFF' : '#999'} />
                <Text style={styles.locationText}>{formatLocation()}</Text>
                {loadingLocation && <Text style={styles.locationLoading}>Obteniendo...</Text>}
              </View>
              {!location && (
                <CustomButton
                  title="Obtener Ubicación"
                  onPress={getLocation}
                  variant="outline"
                  loading={loadingLocation}
                />
              )}
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <CustomButton
                title="Crear Tarea"
                onPress={handleCreateTask}
                loading={loading}
                fullWidth
                variant="primary"
              />
              <CustomButton
                title="Cancelar"
                onPress={() => router.back()}
                fullWidth
                variant="outline"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 40,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  form: {
    gap: 24,
  },
  section: {
    gap: 12,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  imageContainer: {
    gap: 12,
  },
  image: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  changeImageButton: {
    alignSelf: 'center',
    padding: 12,
  },
  changeImageText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  imagePlaceholder: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  imagePlaceholderText: {
    fontSize: 14,
    color: '#999',
  },
  imageOptionsContainer: {
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'space-between',
  },
  imageOptionButton: {
    flex: 1,
    height: 150,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  imageOptionText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    gap: 12,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  locationLoading: {
    fontSize: 12,
    color: '#007AFF',
    fontStyle: 'italic',
  },
  actions: {
    gap: 12,
    marginTop: 24,
  },
});
