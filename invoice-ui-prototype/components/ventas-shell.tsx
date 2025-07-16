"use client";

export function VentasShell() {
  return (
    <div className="flex h-screen w-full flex-col">
      <div className="flex flex-1 overflow-hidden">
        <iframe
          className="w-full h-11/12"
          src="https://lookerstudio.google.com/embed/reporting/d141323b-6590-47a3-bd15-09c0cfc6e83d/page/p_kqdzelsdtd"
          frameBorder="0"
          style={{ border: 0 }}
          allowFullScreen
          sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        ></iframe>
      </div>
    </div>
  );
}
