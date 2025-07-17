# --- ETAPA 1: Builder ---
FROM quay.io/keycloak/keycloak:26.2.5 AS builder

# Configuración para PostgreSQL
ENV KC_DB=postgres
ENV KC_HEALTH_ENABLED=true
ENV KC_METRICS_ENABLED=true

# Copiamos tu tema personalizado
COPY ./themes/cima-theme /opt/keycloak/themes/cima-theme

# Build optimizado para PostgreSQL
RUN /opt/keycloak/bin/kc.sh build

# --- ETAPA 2: Imagen Final ---
FROM quay.io/keycloak/keycloak:26.2.5

# Copiamos desde el builder
COPY --from=builder /opt/keycloak/ /opt/keycloak/

# Copiamos el realm de configuración
COPY realm-export.json /opt/keycloak/data/import/realm.json

# Variables de entorno por defecto
ENV KC_DB=postgres
ENV KC_HEALTH_ENABLED=true
ENV KC_METRICS_ENABLED=true
ENV KC_HOSTNAME_STRICT=false
ENV KC_HOSTNAME_STRICT_HTTPS=false

# Exponemos el puerto
EXPOSE 8080

# Comando de inicio
ENTRYPOINT ["/opt/keycloak/bin/kc.sh"]