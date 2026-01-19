# FinancieraApp - Aplicación de Gestión de Productos Financieros

Esta aplicación fue desarrollada como prueba técnica para gestión de productos financieros, utilizando Angular 21.1.0 con arquitectura limpia, Signals y mejores prácticas de desarrollo.

## 📋 Requisitos Previos

Antes de ejecutar la aplicación, asegúrate de tener instalado:

- **Node.js** v18 o superior
- **npm** v9 o superior
- **Angular CLI** (se instalará automáticamente con las dependencias)

## 🚀 Instalación y Configuración

### 1. Clonar el Repositorio

```bash
git clone [URL_DEL_REPOSITORIO]
cd financiera-app
```

### 2. Instalar Dependencias

```bash
npm install
```

### 3. Configurar el Backend

El proyecto requiere un backend local corriendo en el puerto 3002. Sigue estos pasos:

1. Descarga el proyecto backend desde el archivo proporcionado (`repo-interview-main.zip`)
2. Descomprime el archivo
3. Abre una terminal en la carpeta del backend
4. Instala las dependencias:
   ```bash
   npm install
   ```
5. Inicia el servidor backend:
   ```bash
   npm run start:dev
   ```
6. Verifica que el servidor esté corriendo en `http://localhost:3002`

### 4. Iniciar la Aplicación Frontend

En otra terminal, desde la carpeta del proyecto frontend:

```bash
npm start
# O alternativamente:
ng serve
```

La aplicación estará disponible en `http://localhost:4200/`

## 🧪 Ejecución de Pruebas Unitarias

### Ejecutar todas las pruebas

```bash
npm test
# O:
npm run test
```

### Ejecutar pruebas en modo watch

```bash
npm run test:watch
```

### Ejecutar pruebas con cobertura

```bash
npm run test:coverage
```

Este comando generará un reporte de cobertura en la carpeta `coverage/`. Puedes abrir `coverage/lcov-report/index.html` en tu navegador para ver el reporte detallado.

**Cobertura mínima requerida: 70%**

## 🏗️ Construcción del Proyecto

### Build de desarrollo

```bash
npm run build
```

### Build de producción

```bash
ng build --configuration production
```

Los archivos compilados se guardarán en la carpeta `dist/`

## 📁 Estructura del Proyecto

```
financiera-app/
├── src/
│   ├── app/
│   │   ├── core/                    # Funcionalidades core de la aplicación
│   │   │   ├── components/          # Componentes reutilizables (skeletons, notificaciones)
│   │   │   ├── constants/           # Constantes de la aplicación
│   │   │   ├── interceptors/        # Interceptores HTTP
│   │   │   ├── models/              # Modelos de datos compartidos
│   │   │   ├── services/            # Servicios core (notificaciones, loading)
│   │   │   ├── store/               # Gestión de estado (ProductStore)
│   │   │   └── validators/          # Validadores personalizados
│   │   ├── data/                    # Capa de datos
│   │   │   └── repositories/        # Implementaciones de repositorios
│   │   ├── domain/                  # Capa de dominio (Clean Architecture)
│   │   │   ├── models/              # Entidades de dominio
│   │   │   ├── repositories/        # Interfaces de repositorios
│   │   │   └── usecases/            # Casos de uso
│   │   └── presentation/            # Capa de presentación
│   │       └── pages/               # Componentes de página
│   │           ├── product-list/    # Listado de productos
│   │           └── product-form/    # Formulario de productos
│   ├── environments/                # Configuraciones de entorno
│   └── styles.scss                  # Estilos globales
├── coverage/                        # Reportes de cobertura de tests
├── public/                          # Archivos estáticos
├── acciones.md                      # Documentación de acciones realizadas
├── jest.config.js                   # Configuración de Jest
└── package.json                     # Dependencias y scripts
```

## 🎯 Funcionalidades Implementadas

### F1 - Listado de Productos
Visualización de productos financieros con diseño responsivo y skeleton loader.

### F2 - Búsqueda de Productos
Búsqueda en tiempo real por nombre o descripción.

### F3 - Cantidad de Registros
Selector para mostrar 5, 10 o 20 registros por página con paginación simple.

### F4 - Agregar Producto
Formulario completo con validaciones en tiempo real y mensajes de error visuales.

### F5 - Editar Producto
Edición de productos existentes con validaciones y campo ID deshabilitado.

### F6 - Eliminar Producto
Eliminación con modal de confirmación.

## 🛠️ Tecnologías Utilizadas

- **Angular** 21.1.0
- **TypeScript** 5.9.2
- **RxJS** 7.8.0
- **Jest** 30.2.0 (testing)
- **SCSS** (estilos sin frameworks)

## 📐 Arquitectura

La aplicación sigue los principios de **Clean Architecture** y **SOLID**:

- **Separación de capas**: Domain, Data, Presentation
- **Inversión de dependencias**: Repositorios abstractos
- **Casos de uso**: Lógica de negocio encapsulada
- **Estado reactivo**: Signals de Angular

## ✨ Características Destacadas

- ✅ Skeletons loaders para mejor UX
- ✅ Manejo centralizado de errores con interceptores
- ✅ Notificaciones toast para feedback al usuario
- ✅ Validaciones robustas en formularios
- ✅ Diseño responsive
- ✅ Gestión de estado con Signals
- ✅ Tests unitarios con cobertura >70%
- ✅ Paginación simple para navegación

## 🐛 Solución de Problemas

### El backend no responde
Asegúrate de que el servidor backend esté corriendo en el puerto 3002. Verifica ejecutando:
```bash
curl http://localhost:3002/bp/products
```

### Error de CORS
El backend debe estar configurado para aceptar peticiones desde `http://localhost:4200`

### Las pruebas fallan
Asegúrate de haber instalado todas las dependencias:
```bash
npm install
```

## 📝 Notas Adicionales

- La aplicación usa **Standalone Components** (no módulos)
- Todos los componentes usan **Signals** para reactividad
- No se utilizan frameworks de UI (Bootstrap, Material, etc.)
- Los estilos son completamente personalizados con SCSS

## 👤 Autor

Santiago Alfredo Osorio Rubio
Ingeniero de Sistemas

Correo electrónico: santiago.osorio@gmail.com
Teléfono: +57 310 396 5153

## 📄 Licencia

Este proyecto fue desarrollado como prueba técnica.
