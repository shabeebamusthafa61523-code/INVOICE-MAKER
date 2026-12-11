import React, { useRef, useEffect, useState } from 'react';
import { Eraser, PenTool } from 'lucide-react';

const SignaturePad = ({ label, value, onChange, disabled = false }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isEmpty, setIsEmpty] = useState(!value);

  // Load existing signature if value provided
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (value) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setIsEmpty(false);
      };
      img.src = value;
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setIsEmpty(true);
    }
  }, [value]);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = e.clientX;
    let clientY = e.clientY;

    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e) => {
    if (disabled) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCoordinates(e);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#222222'; // Pure Corporate Black ink
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing || disabled) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCoordinates(e);

    ctx.lineTo(x, y);
    ctx.stroke();
    setIsEmpty(false);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (onChange) {
      const dataUrl = canvas.toDataURL('image/png');
      onChange(dataUrl);
    }
  };

  const handleClear = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setIsEmpty(true);
    if (onChange) {
      onChange('');
    }
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-[#F3F4F6] flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5 text-[#222222] dark:text-[#F3F4F6]" />
          {label}
        </label>
        {!isEmpty && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="no-print inline-flex items-center gap-1 text-[11px] font-semibold text-[#666666] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-white transition-colors py-0.5 px-2 rounded bg-white dark:bg-[#1F2937] hover:bg-[#F5F5F5] dark:hover:bg-[#374151] border border-[#E5E5E5] dark:border-[#374151]"
            title="Clear signature"
          >
            <Eraser className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      <div className="relative border-2 border-dashed border-[#E5E5E5] dark:border-[#4B5563] rounded-lg bg-white overflow-hidden hover:border-[#666666] dark:hover:border-[#9CA3AF] transition-colors touch-none">
        <canvas
          ref={canvasRef}
          width={320}
          height={90}
          className="w-full h-[90px] cursor-crosshair bg-white block"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
        {isEmpty && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-xs font-medium text-[#666666] italic">
            Draw {label.toLowerCase()} here
          </div>
        )}
      </div>
      <p className="text-[10px] text-[#666666] dark:text-[#9CA3AF] mt-1 text-center font-medium">
        Authorized Corporate Sign-off
      </p>
    </div>
  );
};

export default SignaturePad;
