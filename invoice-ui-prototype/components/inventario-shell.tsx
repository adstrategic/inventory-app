"use client";

export function InventarioShell() {
  return (
    <div className="flex h-screen w-full flex-col">
      <div className="flex flex-1 overflow-hidden">
        <iframe
          className="w-full h-11/12"
          src="https://lookerstudio.google.com/embed/reporting/a366065f-8a66-4327-b036-8f91e90dc23f/page/XMWNF"
          frameBorder="0"
          style={{ border: 0 }}
          allowFullScreen
          sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        ></iframe>
      </div>
    </div>
  );
}
