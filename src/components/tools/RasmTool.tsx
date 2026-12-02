'use client';

import { useState, useRef } from 'react';
import { Upload, Download, Crop, Minimize2 } from 'lucide-react';

export default function RasmTool() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('rasm');
  const [originalSizeKb, setOriginalSizeKb] = useState<number>(0);
  const [processedSizeKb, setProcessedSizeKb] = useState<number>(0);
  const [quality, setQuality] = useState<number>(75);
  const [mode, setMode] = useState<'compress' | '3x4'>('compress');
  const [outputUrl, setOutputUrl] = useState<string | null>(null);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name.replace(/\.[^/.]+$/, '') || 'rasm');
    setOriginalSizeKb(Math.round(file.size / 1024));
    setOutputUrl(null);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageSrc(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const processImage = () => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (mode === 'compress') {
      const maxWidth = 1600;
      const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    } else {
      // 3x4 nisbat (masalan, 600x800 px — aniq 3:4 proporsiya)
      const targetW = 600;
      const targetH = 800;
      canvas.width = targetW;
      canvas.height = targetH;

      const targetRatio = targetW / targetH; // 0.75
      const imgRatio = img.naturalWidth / img.naturalHeight;

      let sx = 0;
      let sy = 0;
      let sWidth = img.naturalWidth;
      let sHeight = img.naturalHeight;

      if (imgRatio > targetRatio) {
        sWidth = img.naturalHeight * targetRatio;
        sx = (img.naturalWidth - sWidth) / 2;
      } else {
        sHeight = img.naturalWidth / targetRatio;
        sy = (img.naturalHeight - sHeight) / 2;
      }

      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);
    }

    const mimeType = mode === '3x4' ? 'image/jpeg' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(mimeType, quality / 100);
    setOutputUrl(dataUrl);

    // Base64 hajmini taxminiy KB da hisoblash
    const base64Length = dataUrl.split(',')[1]?.length ?? 0;
    const bytes = Math.round((base64Length * 3) / 4);
    setProcessedSizeKb(Math.max(1, Math.round(bytes / 1024)));
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5">
      {/* Rejim tanlash: Siqish yoki 3x4 */}
      <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-xl">
        <button
          type="button"
          onClick={() => {
            setMode('compress');
            setOutputUrl(null);
          }}
          className={`py-2.5 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
            mode === 'compress'
              ? 'bg-white text-blue-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Minimize2 className="w-4 h-4" />
          <span>Hajmini kichraytirish</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('3x4');
            setOutputUrl(null);
          }}
          className={`py-2.5 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
            mode === '3x4'
              ? 'bg-white text-blue-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Crop className="w-4 h-4" />
          <span>3x4 rasm tayyorlash</span>
        </button>
      </div>

      {/* Rasm yuklash */}
      <label className="block cursor-pointer border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-6 text-center bg-slate-50/60 transition-colors">
        <Upload className="w-7 h-7 text-blue-600 mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-800">
          {imageSrc ? 'Boshqa rasm tanlash' : 'Telefondan yoki kompyuterdan rasm tanlang'}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          JPG, PNG, WEBP • Rasm serverga yuborilmaydi
        </p>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {imageSrc && (
        <div className="space-y-4">
          {/* Sifat sozlamasi */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-600">
              <span>Sifat darajasi</span>
              <span>{quality}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={95}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          {/* Asl rasm */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
              <p className="text-xs font-semibold text-slate-600 mb-2">
                Asl rasm ({originalSizeKb} KB)
              </p>
              <img
                ref={imgRef}
                src={imageSrc}
                alt="Asl rasm"
                className="max-h-64 w-auto mx-auto rounded-lg object-contain"
              />
            </div>

            {/* Tayyor natija */}
            <div className="border border-slate-200 rounded-xl p-3 bg-blue-50/30">
              <p className="text-xs font-semibold text-slate-700 mb-2">
                {outputUrl
                  ? `Tayyor natija (${processedSizeKb} KB)`
                  : 'Natija shu yerda chiqadi'}
              </p>
              {outputUrl ? (
                <img
                  src={outputUrl}
                  alt="Tayyor rasm"
                  className="max-h-64 w-auto mx-auto rounded-lg object-contain"
                />
              ) : (
                <div className="h-44 flex items-center justify-center text-xs text-slate-400">
                  “Tayyorlash” tugmasini bosing
                </div>
              )}
            </div>
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {/* Harakat tugmalari */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={processImage}
              className="flex-1 py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors"
            >
              {mode === '3x4' ? '3x4 rasmni tayyorlash' : 'Hajmini kichraytirish'}
            </button>

            {outputUrl && (
              <a
                href={outputUrl}
                download={`${fileName}-${mode === '3x4' ? '3x4' : 'siqilgan'}.jpg`}
                className="flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Yuklab olish</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
