import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  createPost,
  requestMediaSignature,
  uploadBinaryWithProgress,
} from '../services/mediaApi';
import {
  ALLOWED_IMAGE_MIMES,
  MAX_UPLOAD_BYTES,
  type AllowedImageMime,
  type CreatedPost,
} from '../types/media';

export interface ImageUploadProps {
  getIdToken: () => Promise<string | null>;
  onPostCreated: (post: CreatedPost) => void;
}

type UploadStage = 'idle' | 'signing' | 'uploading' | 'saving' | 'done';

export function ImageUpload({ getIdToken, onPostCreated }: ImageUploadProps) {
  const captionId = useId();
  const fileId = useId();
  const progressId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [stage, setStage] = useState<UploadStage>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setProgress(0);
    setStage('idle');

    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!ALLOWED_IMAGE_MIMES.includes(file.type as AllowedImageMime)) {
      setSelectedFile(null);
      setError('Invalid MIME type. Only image/jpeg, image/png, or image/webp are allowed.');
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setSelectedFile(null);
      setError('File exceeds the 5MB maximum size limit.');
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (stage === 'signing' || stage === 'uploading' || stage === 'saving') {
      return;
    }

    setError(null);

    const trimmedCaption = caption.trim();
    if (!trimmedCaption) {
      setError('Please enter a caption.');
      return;
    }

    if (!selectedFile) {
      setError('Please choose an image file (JPEG, PNG, or WebP, max 5MB).');
      return;
    }

    const idToken = await getIdToken();
    if (!idToken) {
      setError('Please sign in first to obtain a Firebase Bearer token.');
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      setStage('signing');
      setProgress(0);
      const signed = await requestMediaSignature(idToken, selectedFile, controller.signal);

      setStage('uploading');
      const cdnUrl = await uploadBinaryWithProgress(
        signed,
        selectedFile,
        (percent) => setProgress(percent),
        controller.signal,
      );

      setStage('saving');
      const createdPost = await createPost(
        idToken,
        { mediaUrl: cdnUrl, caption: trimmedCaption },
        controller.signal,
      );

      onPostCreated(createdPost);
      setStage('done');
      setCaption('');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (uploadError: unknown) {
      setStage('idle');
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.');
    } finally {
      abortControllerRef.current = null;
    }
  };

  const isBusy = stage === 'signing' || stage === 'uploading' || stage === 'saving';

  return (
    <section className="upload-card" aria-label="Direct media upload">
      <h2>Direct Signed Image Upload</h2>

      <form className="upload-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor={captionId}>Caption</label>
          <textarea
            id={captionId}
            rows={3}
            placeholder="Describe the uploaded evidence image..."
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor={fileId}>Image File (JPEG, PNG, WebP — max 5MB)</label>
          <input
            ref={fileInputRef}
            id={fileId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            required
          />
        </div>

        {(isBusy || stage === 'done') && (
          <div className="progress-wrapper" aria-live="polite">
            <label htmlFor={progressId} className="progress-label">
              {stage === 'signing' && 'Requesting presigned upload URL...'}
              {stage === 'uploading' && `Uploading directly to cloud storage: ${progress}%`}
              {stage === 'saving' && 'Saving metadata to MongoDB...'}
              {stage === 'done' && 'Upload complete (100%)'}
            </label>
            <div className="progress-track">
              <div
                id={progressId}
                className="progress-fill"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn-primary" disabled={isBusy}>
          {isBusy ? 'Uploading...' : 'Upload & Publish'}
        </button>
      </form>
    </section>
  );
}
