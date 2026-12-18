import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import type { AppLanguage } from '../types';
import { compressImageFileToDataUrl, isValidImageSource } from '../utils/imageUpload';

interface ImageUploadFieldProps {
  label: string;
  value?: string;
  language: AppLanguage;
  onChange: (nextDataUrl: string) => void;
  shape?: 'square' | 'circle';
  maxDimension?: number;
  preserveTransparency?: boolean;
  helperText?: string;
}

export function ImageUploadField({
  label,
  value,
  language,
  onChange,
  shape = 'square',
  maxDimension = 640,
  preserveTransparency = false,
  helperText,
}: ImageUploadFieldProps) {
  const isCkb = language === 'ckb';
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasPreview = isValidImageSource(value);

  const processFile = async (file: File | null | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setUploading(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxDimension,
        preserveTransparency,
      });
      onChange(dataUrl);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'FILE_TOO_LARGE') {
        setErrorMsg(
          isCkb
            ? 'قەبارەی وێنەکە زۆر گەورەیە (زۆرترین ١٠ مێگابایت).'
            : 'Image file is too large (max 10 MB).'
        );
      } else if (code === 'UNSUPPORTED_SVG') {
        setErrorMsg(
          isCkb
            ? 'تکایە وێنەی JPG، PNG یان WebP هەڵبژێرە.'
            : 'Please select a JPG, PNG, or WebP image.'
        );
      } else {
        setErrorMsg(
          isCkb
            ? 'نەتوانرا ئەم فایلە وەک وێنە ئەپلۆد بکرێت. تکایە وێنەیەکی تر هەڵبژێرە.'
            : 'Could not upload this file. Please pick a valid JPG, PNG, or WebP image.'
        );
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="text-[12.5px] font-medium text-[#5A483B]">{label}</div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={(e) => void processFile(e.target.files?.[0])}
        className="sr-only"
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void processFile(e.dataTransfer.files?.[0]);
        }}
        className={`flex flex-wrap items-center gap-3.5 rounded-xl border border-dashed p-3 transition-colors ${
          dragging
            ? 'border-[#B0843B] bg-[#FBF2E1]'
            : 'border-[#D4C2A8] bg-white hover:border-[#B0843B]/75'
        }`}
      >
        {/* Thumbnail Preview */}
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border border-[#E6DCCD] bg-[#F6F1E9] ${
            shape === 'circle' ? 'rounded-full' : 'rounded-xl'
          }`}
        >
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#B0843B]" />
          ) : hasPreview ? (
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus className="h-6 w-6 text-[#9C8976]" />
          )}
        </div>

        {/* Upload / Replace / Remove Controls */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9B390] bg-[#21130C] px-3 py-1.5 text-[12px] font-semibold text-[#FAF0DD] transition-colors hover:bg-[#311D13] disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5 text-[#DFB86B]" />
              <span>
                {uploading
                  ? isCkb
                    ? 'لە ئەپلۆدکردندایە...'
                    : 'Uploading...'
                  : hasPreview
                  ? isCkb
                    ? 'گۆڕینی وێنە'
                    : 'Change Photo'
                  : isCkb
                  ? 'ئەپلۆدکردنی وێنە'
                  : 'Upload Photo'}
              </span>
            </button>

            {hasPreview && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  setErrorMsg(null);
                  onChange('');
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5D8C5] bg-[#FAF6F0] px-2.5 py-1.5 text-[12px] font-medium text-[#7D4239] hover:bg-[#FDF1F0]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isCkb ? 'سڕینەوە' : 'Remove'}</span>
              </button>
            )}
          </div>

          <p className="text-[11.5px] text-[#7D6A59]">
            {helperText ??
              (isCkb
                ? 'لە ئامێرەکەتەوە وێنە هەڵبژێرە یان ڕابکێشە ئێرە (JPG، PNG، WebP).'
                : 'Pick from your device or drag & drop here (JPG, PNG, WebP).')}
          </p>
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="text-[12px] font-medium text-[#8E2A22]">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
