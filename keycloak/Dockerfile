FROM quay.io/keycloak/keycloak:latest

# Copia el archivo de configuración del realm al directorio de importación
COPY realm-export.json /opt/keycloak/data/import/realm.json

EXPOSE 8080

# Inicia Keycloak e importa el realm al arrancar
ENTRYPOINT ["/opt/keycloak/bin/kc.sh", "start", "--import-realm"]