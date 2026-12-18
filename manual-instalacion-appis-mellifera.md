# Manual de Instalación - APPIS MELLIFERA con Docker

## Tabla de Contenidos
1. [Requisitos del Sistema](#requisitos-del-sistema)
2. [Estructura del Proyecto](#estructura-del-proyecto)
3. [Configuración Inicial](#configuración-inicial)
4. [Instalación Paso a Paso](#instalación-paso-a-paso)
5. [Verificación del Despliegue](#verificación-del-despliegue)
6. [Acceso a la Aplicación](#acceso-a-la-aplicación)
7. [Gestión de Contenedores](#gestión-de-contenedores)
8. [Configuración de Variables de Entorno](#configuración-de-variables-de-entorno)
9. [Solución de Problemas](#solución-de-problemas)
10. [Comandos Útiles](#comandos-útiles)

---

## Requisitos del Sistema

### Hardware Mínimo
- **Procesador**: Intel i5 o superior (o equivalente AMD)
- **RAM**: 8 GB mínimo (16 GB recomendado)
- **Espacio en disco**: 10 GB disponibles

### Software Requerido
- **Docker Desktop**: versión 20.10 o superior
- **Docker Compose**: versión 2.0 o superior (incluido en Docker Desktop)
- **Sistema Operativo**: Windows 10/11, macOS, o Linux

### Configuración de Windows
Si usas **Windows 10/11**:
1. Habilita **WSL 2** (Windows Subsystem for Linux 2)
2. Instala **Docker Desktop** con backend WSL 2
3. Asigna suficientes recursos en Docker Desktop:
   - Memoria: 6-8 GB
   - CPUs: 4+

### Puertos Necesarios
Asegúrate de que estos puertos estén disponibles:
- **5173**: Frontend (Vite/Nginx)
- **8080**: Backend API (Spring Boot)
- **27018**: MongoDB (base de datos)

---

## Estructura del Proyecto

```
appis-mellifera/
├── docker-compose.yml          # Configuración de contenedores
├── .env                         # Variables de entorno
├── manual-instalacion-appis-mellifera.md
├── backend/
│   ├── Dockerfile              # Imagen del backend (Spring Boot)
│   ├── pom.xml                 # Dependencias Maven
│   ├── mvnw / mvnw.cmd         # Maven Wrapper
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/           # Código fuente Java
│   │   │   └── resources/
│   │   │       ├── application.yml
│   │   │       ├── uploads/    # Archivos cargados
│   │   │       ├── models/     # Modelos ML (ONNX)
│   │   │       └── credentials/# Credenciales (Google Drive)
│   │   └── test/
│   └── target/                 # Compilados (generado)
│
├── frontend/
│   ├── Dockerfile              # Imagen del frontend
│   ├── package.json            # Dependencias Node.js
│   ├── vite.config.js          # Configuración Vite
│   ├── tailwind.config.js      # Configuración Tailwind
│   ├── nginx.conf              # Configuración Nginx
│   ├── src/
│   │   ├── main.jsx            # Punto de entrada
│   │   ├── index.css           # Estilos globales
│   │   ├── api/                # Servicios API
│   │   ├── components/         # Componentes React
│   │   ├── views/              # Páginas/Vistas
│   │   ├── Redux/              # Estado global
│   │   └── ...
│   └── public/
│       └── assets/             # Recursos estáticos
│
└── appis_doc/                   # Documentación del proyecto
    ├── Especificaciones-detalladas-del-sistema.md
    ├── arquitecturaSoftware/
    ├── modeladoProcesos/
    └── ...
```

---

## Configuración Inicial

### 1. Obtener el Proyecto

```bash
# Clona el repositorio o descarga el ZIP
git clone <repository-url>
cd appis-mellifera
```

### 2. Validar el Archivo `.env`

Revisa que el archivo `.env` exista en la raíz del proyecto con estas variables esenciales:

```env
# Configuración General
COMPOSE_PROJECT_NAME=appis-mellifera

# MongoDB
MONGO_VERSION=7.0
MONGO_PORT=27018
MONGO_DB_NAME=appismellifera_db
MONGODB_URI=mongodb://mongo:27017/appismellifera_db

# Backend (Spring Boot)
SERVER_PORT=8080
SERVER_CONTEXT_PATH=/app/v1/appismellifera
FRONT_SITE_URL=http://localhost:5173/

# Modelos y credenciales
MODELO_RUTA_CODEX=/app/models/estandar_codex.onnx
MODELO_RUTA_MIEL=/app/models/modelo_miel.onnx
GOOGLE_DRIVE_CREDENTIALS_PATH=/app/credentials/credentials.json

# Correo (SMTP)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=tu_email@gmail.com
MAIL_PASSWORD=tu_contraseña_app

# Frontend
FRONTEND_PORT=5173
VITE_API_URL=http://localhost:8080/app/v1/appismellifera
```

> ⚠️ **Importante**: Reemplaza `MAIL_USERNAME` y `MAIL_PASSWORD` con credenciales válidas.

### 3. Preparar Directorios

Crea las carpetas necesarias para volúmenes:

```bash
mkdir -p backend/src/main/resources/uploads
mkdir -p backend/src/main/resources/models
mkdir -p backend/src/main/resources/credentials
```

---

## Instalación Paso a Paso

### Opción A: Instalación Automática (Recomendado)

Abre una terminal en la carpeta raíz del proyecto y ejecuta:

```bash
docker compose up --build -d
```

**Este comando realiza**:
1. Descarga las imágenes base necesarias
2. Construye la imagen del backend (Spring Boot + Maven)
3. Construye la imagen del frontend (Node.js + Vite)
4. Crea la red de contenedores
5. Inicia los servicios en modo background (`-d`)

**Tiempo estimado**: 3-5 minutos (según velocidad de internet)

### Opción B: Instalación Manual (Paso a Paso)

```bash
# 1. Construir backend
docker compose build backend

# 2. Construir frontend
docker compose build frontend

# 3. Iniciar todos los servicios
docker compose up -d

# 4. Ver logs en tiempo real
docker compose logs -f
```

### Opción C: Reconstruir Desde Cero

```bash
# Elimina todos los contenedores, redes y volúmenes previos
docker compose down -v

# Construye e inicia nuevamente
docker compose up --build -d
```

---

## Verificación del Despliegue

### 1. Verificar Estado de Contenedores

```bash
docker compose ps
```

**Salida esperada**:
```
NAME                           COMMAND                  SERVICE      STATUS       PORTS
appis-mellifera-mongo          mongod --replSet rs0     mongo        Up 30s       0.0.0.0:27018->27017/tcp
appis-mellifera-backend        java -jar /app/...       backend      Up 15s       0.0.0.0:8080->8080/tcp
appis-mellifera-frontend       /docker-entrypoint....   frontend     Up 10s       0.0.0.0:5173->80/tcp
```

Todos los servicios deben estar en estado **Up**.

### 2. Verificar Logs

**Ver logs generales**:
```bash
docker compose logs
```

**Ver logs de un servicio específico**:
```bash
docker compose logs backend
docker compose logs frontend
docker compose logs mongo
```

**Ver logs en vivo**:
```bash
docker compose logs -f backend
```

### 3. Verificar Conectividad

**Prueba conexión a MongoDB**:
```bash
docker compose exec mongo mongosh --eval "db.runCommand({ping:1})"
```

**Prueba API Backend**:
```bash
curl http://localhost:8080/app/v1/appismellifera/swagger-ui/index.html
```

---

## Acceso a la Aplicación

Una vez que todos los servicios estén activos:

| Componente | URL | Descripción |
|---|---|---|
| **Frontend** | http://localhost:5173 | Aplicación web principal |
| **API Backend** | http://localhost:8080/app/v1/appismellifera | Endpoints REST |
| **Swagger UI** | http://localhost:8080/app/v1/appismellifera/swagger-ui/index.html | Documentación interactiva de API |
| **MongoDB** | mongodb://localhost:27018 | Base de datos (conexión directa) |

---

## Gestión de Contenedores

### Detener la Aplicación

```bash
# Detiene todos los contenedores (preserva datos)
docker compose stop
```

### Reiniciar la Aplicación

```bash
# Reinicia todos los contenedores
docker compose restart

# Reinicia un servicio específico
docker compose restart backend
```

### Detener y Eliminar

```bash
# Detiene y elimina contenedores (pero preserva volúmenes/datos)
docker compose down

# Detiene, elimina contenedores Y elimina volúmenes
docker compose down -v
```

### Eliminar Imágenes

```bash
# Elimina las imágenes construidas
docker compose down --rmi all
```

---

## Configuración de Variables de Entorno

### Variables Críticas

| Variable | Descripción | Ejemplo |
|---|---|---|
| `MONGO_PORT` | Puerto de MongoDB | `27018` |
| `MONGO_DB_NAME` | Nombre de la BD | `appismellifera_db` |
| `SERVER_PORT` | Puerto del backend | `8080` |
| `SERVER_CONTEXT_PATH` | Ruta base de API | `/app/v1/appismellifera` |
| `FRONTEND_PORT` | Puerto del frontend | `5173` |
| `VITE_API_URL` | URL de API para el frontend | `http://localhost:8080/app/v1/appismellifera` |
| `MAIL_USERNAME` | Email SMTP | `tu_email@gmail.com` |
| `MAIL_PASSWORD` | Contraseña app SMTP | `**** **** **** ****` |

### Modificar Variables de Entorno

1. Abre el archivo `.env`
2. Edita las variables necesarias
3. Reinicia los contenedores:
```bash
docker compose down
docker compose up --build -d
```

---

## Solución de Problemas

### Problema: "Error: Puerto ya está en uso"

**Causa**: Otro proceso ocupa el puerto

**Solución**:
```bash
# Encuentra qué usa el puerto (ej: 8080)
netstat -ano | findstr :8080    # Windows
lsof -i :8080                   # macOS/Linux

# Cambia el puerto en .env
MONGO_PORT=27019  # Ej: cambio de 27018 a 27019
SERVER_PORT=8081  # Ej: cambio de 8080 a 8081

# Reinicia
docker compose down
docker compose up --build -d
```

### Problema: "El backend no arranca"

**Síntomas**: El contenedor backend se detiene inmediatamente

**Diagnóstico**:
```bash
docker compose logs backend
```

**Causas comunes**:
1. MongoDB no está lista → espera 60 segundos y reinicia
2. Falta archivo `.env` → verifica que exista
3. Error de compilación Maven → revisa logs completos

**Solución**:
```bash
docker compose down
docker compose up --build -d
docker compose logs -f backend  # Observa el arranque
```

### Problema: "El frontend no carga"

**Síntomas**: Error de conexión a http://localhost:5173

**Diagnóstico**:
```bash
docker compose logs frontend
```

**Causas comunes**:
1. Nginx no está configurado → revisa `frontend/nginx.conf`
2. Backend no es alcanzable → verifica `VITE_API_URL` en `.env`

**Solución**:
```bash
# Reinicia solo el frontend
docker compose restart frontend

# O reconstruye
docker compose down
docker compose up --build -d
```

### Problema: "MongoDB no persiste datos"

**Síntomas**: Los datos desaparecen al reiniciar

**Causa**: Volumen no configurado correctamente

**Solución**:
```bash
# Verifica los volúmenes
docker volume ls | grep appis

# Si no existen, reconstruye
docker compose down -v
docker compose up --build -d
```

### Problema: "Error de conexión a la BD desde el backend"

**Síntomas**: Logs del backend muestran "Connection refused to mongo"

**Causa**: `MONGODB_URI` incorrecta en `.env`

**Verificación**:
```bash
# Verifica la URI en .env
cat .env | grep MONGODB_URI

# Debe ser: mongodb://mongo:27017/appismellifera_db
# (nombre del servicio es "mongo", no "localhost")
```

---

## Comandos Útiles

### Información del Sistema

```bash
# Ver todas las imágenes Docker del proyecto
docker compose images

# Ver uso de recursos (CPU, RAM)
docker stats

# Ver variables de entorno del contenedor
docker compose exec backend printenv | grep SERVER
```

### Acceso a Contenedores

```bash
# Entra en bash del backend
docker compose exec backend /bin/bash

# Entra en bash del frontend
docker compose exec frontend /bin/sh

# Entra en shell de MongoDB
docker compose exec mongo mongosh
```

### Base de Datos

```bash
# Conecta a MongoDB localmente
mongosh --port 27018

# Dentro de mongosh, lista colecciones
use appismellifera_db
db.getCollectionNames()
```

### Compilación y Builds

```bash
# Reconstruir solo una imagen
docker compose build backend --no-cache

# Construir con output detallado
docker compose build backend --progress=plain

# Fuerza re-descarga de imágenes base
docker compose build --pull
```

### Limpieza

```bash
# Elimina contenedores detenidos
docker container prune

# Elimina imágenes sin usar
docker image prune

# Elimina volúmenes sin usar
docker volume prune

# Limpieza completa (¡cuidado!)
docker system prune -a --volumes
```

---

## Gestión de Volúmenes

Los volúmenes persisten datos entre reinicios:

| Volumen | Punto de Montaje | Contenido |
|---|---|---|
| `mongo_data` | `/data/db` | Base de datos MongoDB |
| Bind Mount | `/app/uploads` | Archivos cargados por usuarios |
| Bind Mount | `/app/models` | Modelos de ML (ONNX) |
| Bind Mount | `/app/credentials` | Credenciales de servicios externos |

### Limpiar Volúmenes

```bash
# Eliminar todos los volúmenes (¡perderás datos!)
docker compose down -v

# Eliminar solo datos de MongoDB
docker volume rm appis-mellifera_mongo_data
```

---

## Monitoreo en Producción

### Health Checks

El `docker-compose.yml` incluye health checks para cada servicio:

```bash
# Ver estado de salud
docker compose ps

# Monitorea cambios en tiempo real
watch -n 2 'docker compose ps'
```

### Logs Persistentes

```bash
# Exportar logs a archivo
docker compose logs > application.log

# Ver solo errores
docker compose logs | grep -i error
```

---

## Notas Importantes

1. **Seguridad**: El archivo `.env` contiene credenciales. No lo commits a Git.
2. **Rendimiento**: Asigna suficiente RAM a Docker (mínimo 6 GB en Windows).
3. **Persistencia**: Los volúmenes se preservan incluso al ejecutar `docker compose down`.
4. **Desarrollo**: Para cambios en código, reconstruye solo el servicio afectado.
5. **Certificados SSL**: En producción, agrega nginx con certificados válidos.

---

## Soporte y Documentación Adicional

- Documentación del proyecto: `appis_doc/`
- Especificaciones técnicas: `appis_doc/Especificaciones-detalladas-del-sistema.md`
- Arquitectura de software: `appis_doc/arquitecturaSoftware/`
- Modelado de procesos: `appis_doc/modeladoProcesos/`

---

**Última actualización**: 2026-08-17  
**Versión**: 1.0
