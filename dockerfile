FROM node:18-alpine

WORKDIR /app

# 1. Copiar package.json
COPY package.json package-lock.json ./

# 2. Instalar dependencias
RUN npm ci

# 3. Copiar todo (incluye angular.json ya editado)
COPY . .

# 4. Construir Angular
RUN npx ng build --configuration production

# 5. Verificar que se creó la carpeta dist
RUN ls -la dist/ && ls -la dist/calidad-vida-frontend/

# 6. Instalar servidor estático
RUN npm install -g http-server

EXPOSE 4200

# 7. Servir la aplicación
CMD ["http-server", "dist/calidad-vida-frontend/browser", "-p", "4200", "-a", "0.0.0.0"]