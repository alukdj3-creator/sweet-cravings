import { Image as ImageIcon, Link2, Sparkles, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { STUDIO_ASSET_LIBRARY, compressImageFile } from '../lib/firebase';

interface ImageFieldControlProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
}

export function ImageFieldControl({ label, value, onChange }: ImageFieldControlProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showStudioPicker, setShowStudioPicker] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const compressed = await compressImageFile(file);
      onChange(compressed);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-medium text-[#583521]">{label}</label>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-28 h-20 rounded-xl overflow-hidden bg-[#FAF6F0] border border-[#E8DCD2] shrink-0 flex items-center justify-center">
          {value ? (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-[#8E7366]" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3D2314] text-[#FFFDF9] text-xs font-medium hover:bg-[#583521] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{uploading ? 'Optimizing Photo...' : 'Upload Photo'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowStudioPicker((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF6F0] border border-[#E8DCD2] text-[#3D2314] text-xs font-medium hover:bg-[#F7E6E8] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showStudioPicker ? 'Hide Studio Photos' : 'Studio Photos'}</span>
            </button>
          </div>

          <div className="relative">
            <Link2 className="w-3.5 h-3.5 text-[#8E7366] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={value.startsWith('data:image/') ? '' : value}
              onChange={(e) => {
                setUploadError('');
                onChange(e.target.value);
              }}
              placeholder={
                value.startsWith('data:image/')
                  ? 'Uploaded photo active (paste URL here to replace)'
                  : 'Or paste image URL (https://...)'
              }
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#E8DCD2] text-xs text-[#3D2314] placeholder:text-[#8E7366] focus:outline-none focus:border-[#3D2314]"
            />
          </div>

          {uploadError && (
            <p role="alert" className="text-xs text-[#9B2335] font-medium">
              {uploadError}
            </p>
          )}
        </div>
      </div>

      {showStudioPicker && (
        <div className="p-2.5 rounded-xl bg-[#FAF6F0] border border-[#E8DCD2] grid grid-cols-3 sm:grid-cols-6 gap-2">
          {STUDIO_ASSET_LIBRARY.map((asset) => (
            <button
              key={asset.url}
              type="button"
              onClick={() => {
                onChange(asset.url);
                setShowStudioPicker(false);
              }}
              title={asset.label}
              className={`group rounded-lg overflow-hidden border transition-all cursor-pointer ${
                value === asset.url
                  ? 'border-[#3D2314] ring-2 ring-[#3D2314]'
                  : 'border-[#E8DCD2] hover:border-[#705446]'
              }`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img src={asset.url} alt={asset.label} className="w-full h-full object-cover" />
              </div>
              <span className="block px-1 py-0.5 text-[10px] text-[#3D2314] truncate bg-[#FFFDF9]">
                {asset.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
