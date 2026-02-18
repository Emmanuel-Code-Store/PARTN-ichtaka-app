import { useState } from "react";

export interface UploadedFile {
  id: string;
  url?: string;
  public_id?: string;
  type: "image" | "video";
  progress: number;
  uploading: boolean;
  error?: string;
}

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB

export const useCloudinaryUpload = () => {
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const validateFile = (file: File) => {
    if (file.type.startsWith("image") && file.size > MAX_IMAGE_SIZE) {
      throw new Error("Image exceeds 10MB Cloudinary free limit");
    }
    if (file.type.startsWith("video") && file.size > MAX_VIDEO_SIZE) {
      throw new Error("Video exceeds 100MB Cloudinary free limit");
    }
  };

  const uploadFileAndGetUrl = async (
    file: File,
    onProgress?: (percent: number) => void,
  ): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/file");

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        try {
          const res = JSON.parse(xhr.responseText);
          if (xhr.status === 200 && res.url) {
            resolve(res.url);
          } else {
            reject(res.error || "Upload failed");
          }
        } catch (e) {
          reject("Invalid server response");
        }
      };

      xhr.onerror = () => reject("Network error occurred");
      xhr.send(formData);
    });
  };
  return {
    uploadFile: uploadFileAndGetUrl,
    files,
  };
};
