# 📝 TODO List App - Evaluación 2

> **Aplicación móvil de gestión de tareas** desarrollada con **React Native**, **Expo** y **TypeScript**

Aplicación móvil profesional para gestión de tareas (TODO List) que permite a los usuarios crear tareas con título, fotografía y ubicación GPS, marcarlas como completadas, eliminarlas y filtrarlas. Incluye sistema completo de autenticación de usuarios y persistencia de datos local mediante AsyncStorage.

## 📋 Descripción del Proyecto

Este proyecto cumple con los requisitos de la **Evaluación 2** del curso de Desarrollo de Aplicaciones Móviles, implementando una aplicación TODO List completa con las siguientes características principales:

- Sistema de autenticación (login/registro)
- Gestión completa de tareas (CRUD)
- Captura de fotografías con cámara o galería
- Geolocalización automática al crear tareas
- Persistencia de datos con AsyncStorage
- Almacenamiento de imágenes en el sistema de archivos local
- Filtrado de tareas por estado
- Arquitectura profesional siguiendo principios SOLID y Clean Code

## 📱 Funcionalidades

### Autenticación

- ✅ Registro de nuevos usuarios
- ✅ Inicio de sesión
- ✅ Cierre de sesión
- ✅ Persistencia de sesión con AsyncStorage

### Gestión de Tareas

- ✅ Crear tareas con título, foto y ubicación
- ✅ Ver lista de tareas del usuario autenticado
- ✅ Marcar/desmarcar tareas como completadas
- ✅ Eliminar tareas
- ✅ Filtrar tareas (Todas, Pendientes, Completadas)
- ✅ Actualizar lista con pull-to-refresh

### Características Técnicas

- ✅ Captura de fotos con cámara
- ✅ Selección de fotos desde galería
- ✅ Almacenamiento de imágenes en sistema de archivos local
- ✅ Obtención automática de geolocalización
- ✅ Persistencia de datos con AsyncStorage
- ✅ Tareas asociadas a usuarios específicos

## 🛠️ Tecnologías Utilizadas

- **React Native** con **Expo**
- **TypeScript**
- **Expo Router** para navegación
- **AsyncStorage** para persistencia de datos
- **Expo Location** para geolocalización
- **Expo Image Picker** para captura de fotos
- **Expo File System** para almacenamiento de archivos
- **Expo Vector Icons** (Ionicons)
- **React Native Toast Message** para notificaciones elegantes

## 📁 Arquitectura del Proyecto

La aplicación sigue principios de **Clean Code**, **SOLID** y modularidad:

```
evaluacion-2/
├── app/                      # 📱 Rutas y Pantallas (Expo Router)
│   ├── auth/                 # Autenticación
│   │   ├── login.tsx        # Pantalla de inicio de sesión
│   │   └── register.tsx     # Pantalla de registro
│   │   ├── list.tsx         # Lista de tareas con filtros
│   │   └── create.tsx       # Formulario crear tarea
│   ├── _layout.tsx          # Layout raíz con providers
│   ├── index.tsx            # Redirección inicial
│   └── +not-found.tsx       # Pantalla 404
├── components/              # 🧩 Componentes Reutilizables
│   ├── ui/                  # Componentes UI base
│   │   ├── CustomButton.tsx # Botón personalizado
│   │   ├── CustomInput.tsx  # Input con validación
│   │   ├── LoadingSpinner.tsx # Indicador de carga
│   │   └── index.ts         # Barrel export
│   └── TaskCard.tsx         # Tarjeta de tarea
├── contexts/                # 🔄 Estado Global (Context API)
│   ├── AuthContext.tsx      # Autenticación y sesión
│   └── TaskContext.tsx      # CRUD de tareas
├── services/                # 🔧 Servicios (Capa de Negocio)
│   ├── StorageService.ts    # Persistencia AsyncStorage
│   ├── LocationService.ts   # GPS y permisos
│   └── ImageService.ts      # Cámara/galería y storage
├── types/                   # 📝 TypeScript Definitions
│   └── index.ts             # Interfaces y tipos
├── assets/                  # 🎨 Recursos estáticos
│   └── images/              # Iconos de la app
├── .eslintrc.js             # Configuración ESLint
├── .prettierrc              # Configuración Prettier
├── .gitignore               # Archivos ignorados
├── tsconfig.json            # Configuración TypeScript
├── app.json                 # Configuración Expo
└── package.json             # Dependencias
```

### ✨ Estructura Profesional

Esta arquitectura sigue las mejores prácticas de la industria:

- **Separación de responsabilidades** clara entre capas
- **Escalabilidad**: fácil agregar nuevas features
- **Mantenibilidad**: código organizado y documentado
- **Testeable**: lógica aislada en servicios
- **Type-safe**: TypeScript en todo el proyecto

### Principios Aplicados

#### SOLID

- **Single Responsibility**: Cada servicio tiene una responsabilidad única (Storage, Location, Image)
- **Open/Closed**: Componentes extensibles sin modificación (CustomButton con variantes)
- **Liskov Substitution**: Interfaces consistentes en servicios
- **Interface Segregation**: Contextos específicos (Auth, Tasks)
- **Dependency Inversion**: Componentes dependen de abstracciones (Context API)

#### Clean Code

- Nombres descriptivos y semánticos
- Funciones pequeñas con responsabilidad única
- Comentarios JSDoc donde es necesario
- Manejo consistente de errores
- Separación de lógica de negocio y UI

#### Modularidad

- Servicios independientes y reutilizables
- Componentes UI desacoplados
- Context API para estado compartido
- Tipos TypeScript centralizados

## 🚀 Instalación y Ejecución

### Prerequisitos

- Node.js (v16 o superior)
- npm o yarn
- Expo CLI
- Expo Go app en tu dispositivo móvil

### Pasos

1. **Clonar el repositorio**

```bash
git clone eva-sum-2-mobile
cd eva-sum-2-mobile
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Ejecutar la aplicación**

```bash
npx expo start
```

4. **Escanear el código QR** con Expo Go desde tu dispositivo móvil

## 📦 Dependencias Principales

| Dependencia                                 | Versión  | Propósito                  |
| ------------------------------------------- | -------- | -------------------------- |
| `react-native`                              | 0.81.5   | Framework principal        |
| `expo`                                      | ~54.0.25 | Plataforma de desarrollo   |
| `expo-router`                               | ~6.0.15  | Sistema de navegación      |
| `@react-native-async-storage/async-storage` | 2.2.0    | Persistencia de datos      |
| `expo-location`                             | ~19.0.7  | Geolocalización            |
| `expo-image-picker`                         | ~17.0.8  | Acceso a cámara/galería    |
| `expo-file-system`                          | ~19.0.19 | Almacenamiento de archivos |
| `react-native-toast-message`                | ^2.3.3   | Notificaciones toast       |
| `typescript`                                | ~5.9.2   | Tipado estático            |

## 🔧 Scripts Disponibles

```bash
npm start              # Iniciar Expo
npm run android        # Ejecutar en Android
npm run ios            # Ejecutar en iOS
npm run web            # Ejecutar en navegador
npm run lint           # Analizar código (ESLint)
npm run lint:fix       # Corregir errores de linting
npm run format         # Formatear código (Prettier)
npm run format:check   # Verificar formato
npm run type-check     # Verificar tipos TypeScript
```

## 👥 Desarrolladores

- **Alexis Campusano** ([@alexiscampusano](https://github.com/alexiscampusano)) - Desarrollo completo de la aplicación
- **Mauricio Celis** ([@antonio-mcelis](https://github.com/antonio-mcelis)) - Desarrollo completo de la aplicación

## 🤖 Uso de Inteligencia Artificial

Durante el desarrollo se utilizó **GitHub Copilot (Claude Sonnet 4.5)** como herramienta de asistencia.

### Áreas de Uso

**Diseño de Interfaz**
- Definición de sistema de colores, espaciado y tipografía
- Diseño de componentes UI reutilizables
- Layout y organización visual de pantallas

**Resolución de Problemas**
- Errores con APIs de Expo (File System, Router)
- Problemas de navegación y flujos de autenticación
- Compatibilidad de versiones de paquetes

### Rol del Desarrollador

Todo el código fue implementado, revisado y comprendido por el estudiante. La IA fue una herramienta de consulta, pero las decisiones finales y el desarrollo real fueron responsabilidad del desarrollador.

## 📸 Demo en Video

🎥 **[Ver Demo de la Aplicación](https://youtube.com/shorts/rmWwip3bLbo?feature=share)**

El video demuestra:

- Registro e inicio de sesión
- Creación de tareas con foto y ubicación
- Marcar tareas como completadas
- Eliminar tareas
- Filtrado de tareas
- Persistencia de datos

## 🔒 Permisos Necesarios

La aplicación requiere los siguientes permisos:

- **Cámara**: Para capturar fotos de tareas
- **Galería**: Para seleccionar fotos existentes
- **Ubicación**: Para obtener coordenadas al crear tareas

## 📄 Licencia

Este proyecto es parte de una evaluación académica del curso de Desarrollo de Aplicaciones Móviles.

**Institución**: IPSS  
**Curso**: Desarrollo de Aplicaciones Móviles  
**Evaluación**: Evaluación 2 - TODO List App  
**Fecha de Entrega**: 28 de noviembre, 2025\*\*
