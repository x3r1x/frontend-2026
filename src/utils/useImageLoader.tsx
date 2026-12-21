import { uploadSlideImage } from '../services/storage.js';
import {useCallback, useRef} from "react";
import * as React from "react";

const useImageLoader = (onImageLoad: (url: string) => void) => {
    const fileInputRef = useRef<HTMLInputElement|null>(null)

    const onLoaderButtonClick = () => {
        fileInputRef.current?.click()
    }

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadSlideImage(file);
      onImageLoad(url);
    } catch {
      alert('Could not load image');
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onImageLoad]);

    return {
        inputRef: fileInputRef,
        onLoaderButtonClick,
        onFileChange: handleFileChange
    }
}

export default useImageLoader
