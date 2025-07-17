# --- ETAPA 1: Builder ---
FROM quay.io/keycloak/keycloak:26.2.5 AS builder

# --- ¡LA CORRECCIÓN! ---
# Le decimos a Keycloak que se prepare para Postgres desde el build.
ARG KC_DB_VENDOR=postgres
ENV KC_DB=${KC_DB_VENDOR}

# Copiamos tu tema personalizado
COPY ./themes/cima-theme /opt/keycloak/themes/cima-theme

# El comando 'build' ahora se optimizará para Postgres
RUN /opt/keycloak/bin/kc.sh build

# --- ETAPA 2: Imagen Final ---
FROM quay.io/keycloak/keycloak:26.2.5
COPY --from=builder /opt/keycloak/ /opt/keycloak/
COPY realm-export.json /opt/keycloak/data/import/realm.json