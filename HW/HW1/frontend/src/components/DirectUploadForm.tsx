import React, { useEffect, useRef, useState, type FormEvent } from 'react';
import { getBearerToken } from '../lib/firebase';
import {
  createdPostResponseSchema,
  signedMediaResponseSchema,
  uploadEvidenceSchema,
  type SignedMediaParams,
} from '../schemas/feed';
import type { Post } from '../types/post';

interface DirectUploadFormProps {
  apiBaseUrl: string;
  onOptimisticCreate: (optimisticPost: Post) => void;
  onCommitPost: (tempId: string, savedPost: Post) => void;
  onRollbackPost: (tempId: string) => void;
}

function uploadToCloudinaryWithProgress(
  file: File,
  signed: SignedMediaParams,
  onProgress: (percent: number) => void,
  xhrRef: React.MutableRefObject<XMLHttpRequest | null>
): Promise<string> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', signed.apiKey);
    formData.append('timestamp', String(signed.timestamp));
    formData.append('signature', signed.signature);
    formData.append('folder', signed.folder);

    const xhr = new XMLHttpRequest();
    xhrRef.current = xhr;
    xhr.open(
      'POST',
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/auto/upload`
    );

    xhr.upload.onprogress = (event: ProgressEvent<EventTarget>) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      xhrRef.current = null;
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const json = JSON.parse(xhr.responseText) as { secure_url?: unknown };
          if (typeof json.secure_url === 'string' && json.secure_url.length > 0) {
            onProgress(100);
            resolve(json.secure_url);
            return;
          }
          reject(new Error('Upload succeeded without a valid secure_url'));
        } catch {
          reject(new Error('Invalid response from media host'));
        }
      } else {
        reject(new Error(`Direct upload failed with HTTP ${xhr.status}`));
      }
    };

    xhr.onerror = () => {
      xhrRef.current = null;
      reject(new Error('Network error during direct media upload'));
    };

    xhr.onabort = () => {
      xhrRef.current = null;
      reject(new Error('Upload cancelled'));
    };

    xhr.send(formData);
  });
}

export const DirectUploadForm: React.FC<DirectUploadFormProps> = ({
  apiBaseUrl,
  onOptimisticCreate,
  onCommitPost,
  onRollbackPost,
}) => {
  const [username, setUsername] = useState<string>('');
  const [caption, setCaption] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const previewUrls = previewUrlsRef.current;
    return () => {
      xhrRef.current?.abort();
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.clear();
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setErrorMessage('');
    setStatusMessage('');

    const validation = uploadEvidenceSchema.safeParse({
      username,
      caption,
      file: selectedFile,
    });

    if (!validation.success) {
      setErrorMessage(
        validation.error.issues[0]?.message ?? 'Please check your input fields.'
      );
      return;
    }

    const { file, username: cleanUsername, caption: cleanCaption } = validation.data;
    const tempId = `optimistic-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const previewUrl = URL.createObjectURL(file);
    previewUrlsRef.current.add(previewUrl);

    const optimisticPost: Post = {
      _id: tempId,
      username: cleanUsername,
      caption: cleanCaption,
      mediaUrl: previewUrl,
      createdAt: new Date().toISOString(),
      verified: false,
    };

    setSubmitting(true);
    setProgress(5);
    onOptimisticCreate(optimisticPost);

    try {
      const token = await getBearerToken();

      const signRes = await fetch(`${apiBaseUrl}/api/v2/media/sign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ folder: 'evidence-feed' }),
      });

      if (!signRes.ok) {
        throw new Error(`Signature request failed (HTTP ${signRes.status})`);
      }

      const parsedSign = signedMediaResponseSchema.safeParse(await signRes.json());
      if (!parsedSign.success) {
        throw new Error('Invalid upload signature returned by server');
      }

      const mediaUrl = await uploadToCloudinaryWithProgress(
        file,
        parsedSign.data,
        setProgress,
        xhrRef
      );

      const postRes = await fetch(`${apiBaseUrl}/api/v2/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username: cleanUsername,
          caption: cleanCaption,
          mediaUrl,
        }),
      });

      if (!postRes.ok) {
        throw new Error(`Post publish failed (HTTP ${postRes.status})`);
      }

      const parsedCreated = createdPostResponseSchema.safeParse(await postRes.json());
      if (!parsedCreated.success) {
        throw new Error('Server returned an unexpected post payload');
      }

      onCommitPost(tempId, parsedCreated.data.post);
      URL.revokeObjectURL(previewUrl);
      previewUrlsRef.current.delete(previewUrl);

      setUsername('');
      setCaption('');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setStatusMessage('Evidence uploaded and published.');
    } catch (error: unknown) {
      onRollbackPost(tempId);
      URL.revokeObjectURL(previewUrl);
      previewUrlsRef.current.delete(previewUrl);
      setProgress(0);
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to upload evidence.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="upload-section" aria-labelledby="upload-evidence-heading">
      <h2 id="upload-evidence-heading">Submit Media Evidence</h2>
      <form className="upload-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className="form-field">
          <label className="filter-label" htmlFor="evidence-username">
            Username
          </label>
          <input
            id="evidence-username"
            type="text"
            className="filter-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. himass_witness"
            disabled={submitting}
            required
          />
        </div>

        <div className="form-field">
          <label className="filter-label" htmlFor="evidence-caption">
            Caption
          </label>
          <textarea
            id="evidence-caption"
            className="filter-input"
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Describe the evidence context..."
            disabled={submitting}
            required
          />
        </div>

        <div className="form-field">
          <label className="filter-label" htmlFor="evidence-file">
            Media file (image or video, max 10 MB)
          </label>
          <input
            ref={fileInputRef}
            id="evidence-file"
            type="file"
            accept="image/*,video/*"
            className="filter-input"
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            disabled={submitting}
            required
          />
        </div>

        {submitting || progress > 0 ? (
          <div className="progress-wrapper" aria-live="polite">
            <div className="flex justify-between">
              <label htmlFor="upload-progress">Upload progress</label>
              <span>{progress}%</span>
            </div>
            <progress
              id="upload-progress"
              className="upload-progress-bar"
              max={100}
              value={progress}
            />
          </div>
        ) : null}

        {errorMessage ? (
          <p className="field-error" role="alert">
            {errorMessage}
          </p>
        ) : null}

        {statusMessage ? (
          <p className="upload-success" role="status">
            {statusMessage}
          </p>
        ) : null}

        <button
          type="submit"
          className="verify-button"
          disabled={submitting}
        >
          {submitting ? 'Uploading...' : 'Publish Evidence'}
        </button>
      </form>
    </section>
  );
};
