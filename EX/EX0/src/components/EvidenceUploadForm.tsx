import { useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export interface EvidenceUploadFormProps {
  authorName: string;
  onSubmitEvidence: (formData: FormData) => Promise<void> | void;
}

export function EvidenceUploadForm({
  authorName,
  onSubmitEvidence,
}: EvidenceUploadFormProps) {
  const captionId = useId();
  const captionErrorId = useId();
  const fileId = useId();
  const fileErrorId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [captionError, setCaptionError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setSelectedFile(null);
      setFileError('Only JPEG, PNG, or WebP images are allowed.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setSelectedFile(null);
      setFileError('Image size must be 5MB or smaller.');
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setCaptionError(null);
    setSubmitError(null);

    const trimmedCaption = caption.trim();
    if (trimmedCaption.length < 3) {
      setCaptionError('Please enter at least 3 characters describing the evidence.');
      return;
    }

    if (fileError) {
      return;
    }

    // Use native browser FormData so the runtime sets multipart boundaries automatically.
    const formData = new FormData();
    formData.append('author', authorName);
    formData.append('caption', trimmedCaption);
    if (selectedFile) {
      formData.append('evidenceFile', selectedFile);
    }

    setIsSubmitting(true);
    try {
      await onSubmitEvidence(formData);
      setCaption('');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: unknown) {
      setSubmitError(error instanceof Error ? error.message : 'Failed to submit evidence.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="upload-section" aria-label="Submit match evidence">
      <h2 className="section-title">Submit Evidence</h2>

      <form className="evidence-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor={captionId}>Evidence Summary</label>
          <textarea
            id={captionId}
            name="caption"
            rows={3}
            placeholder="Describe timestamp, round number, or match observation..."
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            aria-invalid={Boolean(captionError)}
            aria-describedby={captionError ? captionErrorId : undefined}
            required
          />
          {captionError && (
            <p id={captionErrorId} className="field-error" role="alert">
              {captionError}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor={fileId}>Attach Screenshot (Optional, JPEG/PNG/WebP, max 5MB)</label>
          <input
            ref={fileInputRef}
            id={fileId}
            name="evidenceFile"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            aria-invalid={Boolean(fileError)}
            aria-describedby={fileError ? fileErrorId : undefined}
          />
          {fileError && (
            <p id={fileErrorId} className="field-error" role="alert">
              {fileError}
            </p>
          )}
        </div>

        {submitError && (
          <p className="form-error" role="alert">
            {submitError}
          </p>
        )}

        <div className="evidence-form__footer">
          <span className="status-text">Posting as {authorName}</span>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Post Evidence'}
          </button>
        </div>
      </form>
    </section>
  );
}
