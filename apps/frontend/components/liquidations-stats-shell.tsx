"use client";

export function LiquidationsStatsShell() {
  return (
    <div className="flex h-screen w-full flex-col">
      <div className="flex flex-1 overflow-hidden">
        <iframe
          className="w-full h-11/12"
          src="https://lookerstudio.google.com/embed/reporting/1c9dbc4a-c919-41f5-a560-dee3b4423fa6/page/hUEPF"
          frameBorder="0"
          style={{ border: 0 }}
          allowFullScreen
          sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        ></iframe>
      </div>
    </div>
  );
}
