import { getToken } from './auth.js';
const API_BASE = 'http://localhost:3000/api';

async function uploadSlideImage(file: File): Promise<string> {
  const token = getToken();
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/presentations/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  if (!res.ok) throw new Error('Upload failed');
  const data = await res.json();
  return data.url;
}

export { uploadSlideImage };

async function uploadThumbnail(presentationId: string, file: File): Promise<string> {
    const token = localStorage.getItem('token')
    const formData = new FormData()

    formData.append('thumbnail', file)

    const res = await fetch(`${API_BASE}/presentations/${presentationId}/thumbnail`, {
        method: 'PUT',
        headers: {
            Autorization: `Bearer ${token}`,
        },
        body: formData,
    })

    if (!res.ok) {
        throw new Error('Upload thumbnail failed')
    }
    const data = await res.json()

    return data.url
}

export {uploadThumbnail};
