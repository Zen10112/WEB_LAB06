import type { CreatedPost, SignedUploadResponse } from '../types/media';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'
).replace(/\/+$/, '');

interface ApiErrorBody {
  error?: string;
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as ApiErrorBody;
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error;
    }
  } catch {
    // Ignore JSON parse failures on non-JSON error responses.
  }
  return `${fallback} (HTTP ${response.status})`;
}

export async function requestMediaSignature(
  idToken: string,
  file: File,
  signal?: AbortSignal,
): Promise<SignedUploadResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v2/media/sign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      contentType: file.type,
      fileSize: file.size,
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Failed to sign upload request'));
  }

  return (await response.json()) as SignedUploadResponse;
}

export function uploadBinaryWithProgress(
  signed: SignedUploadResponse,
  file: File,
  onProgress: (percent: number) => void,
  signal?: AbortSignal,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    const handleAbort = () => {
      xhr.abort();
      reject(new Error('Upload canceled.'));
    };

    if (signal) {
      if (signal.aborted) {
        reject(new Error('Upload canceled.'));
        return;
      }
      signal.addEventListener('abort', handleAbort, { once: true });
    }

    const cleanup = () => {
      signal?.removeEventListener('abort', handleAbort);
    };

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      cleanup();
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        if (signed.provider === 'cloudinary') {
          try {
            const parsed = JSON.parse(xhr.responseText) as { secure_url?: string };
            resolve(parsed.secure_url ?? signed.mediaUrl);
            return;
          } catch {
            resolve(signed.mediaUrl);
            return;
          }
        }
        resolve(signed.mediaUrl);
      } else {
        reject(new Error(`Direct storage upload failed (HTTP ${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      cleanup();
      reject(new Error('Network error while uploading directly to object storage.'));
    };

    if (signed.provider === 'r2') {
      xhr.open('PUT', signed.uploadUrl);
      xhr.setRequestHeader('Content-Type', signed.contentType);
      xhr.send(file);
      return;
    }

    const formData = new FormData();
    formData.append('api_key', signed.fields.api_key);
    formData.append('timestamp', signed.fields.timestamp);
    formData.append('folder', signed.fields.folder);
    formData.append('public_id', signed.fields.public_id);
    formData.append('signature', signed.fields.signature);
    formData.append('file', file);

    xhr.open('POST', signed.uploadUrl);
    xhr.send(formData);
  });
}

export async function createPost(
  idToken: string,
  payload: { mediaUrl: string; caption: string },
  signal?: AbortSignal,
): Promise<CreatedPost> {
  const response = await fetch(`${API_BASE_URL}/api/v2/posts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Failed to save post'));
  }

  const data = (await response.json()) as { post: CreatedPost };
  return data.post;
}

export async function fetchPosts(signal?: AbortSignal): Promise<CreatedPost[]> {
  const response = await fetch(`${API_BASE_URL}/api/v2/posts`, { signal });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Failed to load posts'));
  }
  const data = (await response.json()) as { posts: CreatedPost[] };
  return data.posts;
}
