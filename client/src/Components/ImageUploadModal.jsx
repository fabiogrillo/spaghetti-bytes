import { useRef, useState } from 'react';
import { BiImageAdd } from 'react-icons/bi';
import Dialog from './Dialog';

// Pick an image, shrink it in the browser (max 1200px), describe it, insert
// it as base64. Calls onImageSelect({ src, alt }).

const VALID_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const MAX_BYTES = 10 * 1024 * 1024;

const readAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const compressImage = async (file, maxSide = 1200, quality = 0.85) => {
  // GIFs would lose their animation on a canvas; keep them as they are
  if (file.type === 'image/gif') return file;
  const img = new Image();
  img.src = await readAsDataUrl(file);
  await img.decode();
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed'))), file.type, quality)
  );
};

const ImageUploadModal = ({ isOpen, onClose, onImageSelect }) => {
  const [busy, setBusy] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [alt, setAlt] = useState('');
  const [decorative, setDecorative] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  const reset = () => {
    setPreviewUrl(null);
    setAlt('');
    setDecorative(false);
    setError('');
    setBusy(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const takeFile = async (file) => {
    if (!file) return;
    setError('');
    if (!VALID_TYPES.includes(file.type)) {
      setError('That file isn’t a JPG, PNG, GIF or WebP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('That image is over 10 MB. Export a smaller one.');
      return;
    }
    setBusy(true);
    try {
      setPreviewUrl(await readAsDataUrl(await compressImage(file)));
    } catch (err) {
      console.error('Image processing error:', err);
      setError('The image couldn’t be read. Try another file.');
    } finally {
      setBusy(false);
    }
  };

  const handleInsert = (event) => {
    event.preventDefault();
    if (!decorative && !alt.trim()) {
      setError('Describe the image, or mark it as decorative.');
      return;
    }
    onImageSelect({ src: previewUrl, alt: decorative ? '' : alt.trim() });
    handleClose();
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} title="Insert an image">
      {!previewUrl ? (
        <div>
          <label
            htmlFor="image-file"
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); takeFile(e.dataTransfer.files[0]); }}
            className="flex flex-col items-center justify-center gap-2 p-10 text-center cursor-pointer rounded-block border-2 border-dashed"
            style={{ borderColor: dragging ? 'var(--sb-link)' : 'var(--sb-outline)' }}
          >
            <BiImageAdd aria-hidden="true" size={36} />
            <span className="font-bold">{busy ? 'Shrinking the image…' : 'Choose an image or drop it here'}</span>
            <span className="text-sm" style={{ color: 'var(--sb-muted)' }}>JPG, PNG, GIF or WebP, up to 10 MB. Resized to 1200 px.</span>
          </label>
          <input
            id="image-file"
            ref={fileInputRef}
            type="file"
            accept={VALID_TYPES.join(',')}
            onChange={(e) => takeFile(e.target.files[0])}
            className="sr-only"
          />
          {error && <p role="alert" className="sb-error-text">{error}</p>}
        </div>
      ) : (
        <form onSubmit={handleInsert} className="space-y-4">
          <img src={previewUrl} alt="" className="w-full max-h-64 object-contain rounded-block border-2" style={{ borderColor: 'var(--sb-outline)' }} />
          <div>
            <label htmlFor="image-alt" className="sb-label">Alt text</label>
            <textarea
              id="image-alt"
              rows={2}
              className="sb-input"
              value={alt}
              disabled={decorative}
              aria-describedby="image-alt-hint"
              onChange={(e) => { setAlt(e.target.value); setError(''); }}
            />
            <p id="image-alt-hint" className="sb-hint">What a reader who can’t see it needs to know: what it shows and why it’s there.</p>
          </div>
          <label className="flex items-center gap-2 text-sm font-bold cursor-pointer w-fit">
            <input type="checkbox" className="w-4 h-4 accent-current" checked={decorative} onChange={(e) => { setDecorative(e.target.checked); setError(''); }} />
            Decorative only (screen readers skip it)
          </label>
          {error && <p role="alert" className="sb-error-text">{error}</p>}
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button type="button" onClick={reset} className="sb-block sb-press sb-btn">Choose another</button>
            <button type="submit" className="sb-block sb-press sb-fill-ink sb-btn">Insert image</button>
          </div>
        </form>
      )}
    </Dialog>
  );
};

export default ImageUploadModal;
