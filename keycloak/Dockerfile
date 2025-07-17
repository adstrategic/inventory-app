# --- ETAPA 1: Builder ---
# Usamos tu versión exacta de Keycloak y nombramos esta etapa 'builder'
FROM quay.io/keycloak/keycloak:26.2.5 AS builder

# Copiamos tu tema personalizado para que sea parte de la optimización
COPY ./themes/cima-theme /opt/keycloak/themes/cima-theme

# --- ¡Este es el paso más importante! ---
# Pre-construye y optimiza la configuración del servidor con tu tema.
# Esto hace que el arranque en producción sea mucho más rápido y ligero.
RUN /opt/keycloak/bin/kc.sh build

# --- ETAPA 2: Imagen Final ---
# Empezamos desde una imagen limpia de la misma versión para que sea ligera
FROM quay.io/keycloak/keycloak:26.2.5

# Copiamos solo los archivos ya optimizados desde la etapa 'builder'
COPY --from=builder /opt/keycloak/ /opt/keycloak/

# Copiamos el realm para que esté disponible al arrancar y pueda ser importado
COPY realm-export.json /opt/keycloak/data/import/realm.json