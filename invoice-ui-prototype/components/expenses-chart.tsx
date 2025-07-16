"use client";

import { useEffect, useRef } from "react";

export function ExpensesChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Establecer dimensiones del canvas
    canvas.width = canvas.offsetWidth;
    canvas.height = 100;

    // Dibujar el gráfico de dona
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    // Dibujar la dona vacía
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fillStyle = "#F3F4F6";
    ctx.fill();

    // Dibujar el círculo interior para crear la dona
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.6, 0, 2 * Math.PI);
    ctx.fillStyle = "white";
    ctx.fill();
  }, []);

  return (
    <div className="h-[100px] w-full">
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
