"use client";

import { useEffect, useRef } from "react";

export function CashFlowChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = canvas.offsetWidth;
    canvas.height = 100;

    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw month labels
    const months = [
      "JUN",
      "JUL",
      "AUG",
      "SEP",
      "OCT",
      "NOV",
      "DEC",
      "JAN",
      "FEB",
      "MAR",
      "APR",
      "MAY",
    ];
    const monthWidth = canvas.width / months.length;

    ctx.fillStyle = "#9CA3AF";
    ctx.font = "10px Arial";
    ctx.textAlign = "center";

    months.forEach((month, i) => {
      const x = i * monthWidth + monthWidth / 2;
      ctx.fillText(month, x, 90);
    });

    // Draw horizontal grid lines
    ctx.strokeStyle = "#E5E7EB";
    ctx.lineWidth = 1;

    for (let i = 0; i < 5; i++) {
      const y = 20 + i * 15;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }, []);

  return (
    <div className="mt-4 h-[100px] w-full">
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
