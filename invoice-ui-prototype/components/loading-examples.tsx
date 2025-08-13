import React from "react";
import {
  LoadingComponent,
  SuspenseFallback,
  PageLoading,
} from "./loading-component";

export function LoadingExamples() {
  return (
    <div className="p-6 space-y-8">
      <h1 className="text-2xl font-bold mb-6">
        Ejemplos de Componentes de Carga
      </h1>

      {/* Ejemplo básico */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Carga Básica</h2>
        <LoadingComponent variant="default" rows={3} />
      </section>

      {/* Ejemplo de tabla */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Carga de Tabla</h2>
        <LoadingComponent
          variant="table"
          rows={5}
          showHeader={true}
          showActions={true}
        />
      </section>

      {/* Ejemplo de tarjeta */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Carga de Tarjeta</h2>
        <LoadingComponent variant="card" />
      </section>

      {/* Ejemplo de formulario */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Carga de Formulario</h2>
        <LoadingComponent variant="form" rows={4} />
      </section>

      {/* Ejemplo de lista */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Carga de Lista</h2>
        <LoadingComponent
          variant="list"
          rows={4}
          showAvatar={true}
          showActions={true}
        />
      </section>

      {/* Ejemplo de dashboard */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Carga de Dashboard</h2>
        <LoadingComponent variant="dashboard" />
      </section>

      {/* Ejemplo de fallback de Suspense */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Fallback de Suspense</h2>
        <SuspenseFallback />
      </section>

      {/* Ejemplo de carga de página completa */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Carga de Página Completa</h2>
        <div className="border rounded-lg overflow-hidden">
          <PageLoading />
        </div>
      </section>
    </div>
  );
}

// Ejemplo de uso con Suspense
export function ExampleWithSuspense() {
  return (
    <React.Suspense fallback={<SuspenseFallback />}>
      <div className="p-4">
        <h2>Contenido que se carga dinámicamente</h2>
        <p>
          Este contenido se mostrará después de que se cargue completamente.
        </p>
      </div>
    </React.Suspense>
  );
}

// Ejemplo de uso en una página real
export function ExamplePageLoading() {
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    // Simular carga
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <PageLoading />;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Página Cargada</h1>
      <p>El contenido de la página se ha cargado completamente.</p>
    </div>
  );
}
