import Image from "next/image";
import {
  type FileWithPath,
  type DropzoneOptions,
  useDropzone,
} from "react-dropzone";

export type File = FileWithPath;

export function bytesToSize(bytes: number, decimals = 2): string {
  if (bytes === 0) {
    return "0 Bytes";
  }

  const k = 1024;
  const dm = Math.max(decimals, 0);
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${Number.parseFloat((bytes / k ** i).toFixed(dm))} ${sizes[i]}`;
}

export interface FileUploadProps extends DropzoneOptions {
  text?: string;
  caption?: string;
  value: File[];
  onRemove?: (file: File) => void;
  onRemoveAll?: () => void;
  onUpload?: () => void;
  className?: string;
}

const icons: Record<string, string> = {
  jpeg: "/icons/icon-jpg.svg",
  jpg: "/icons/icon-jpg.svg",
  mp4: "/icons/icon-mp4.svg",
  pdf: "/icons/icon-pdf.svg",
  png: "/icons/icon-png.svg",
  svg: "/icons/icon-svg.svg",
};

export function FileUpload({
  caption,
  text,
  value,
  onRemove,
  onRemoveAll,
  ...props
}: FileUploadProps) {
  // force multiple: false if you want single file upload
  const { getRootProps, getInputProps, isDragActive, fileRejections } =
    useDropzone({
      ...props,
      multiple: false,
    });

  const errorMessage =
    fileRejections.length > 0
      ? fileRejections
          .map((rejection) =>
            rejection.errors
              .map((e) => {
                if (e.code === "file-too-large")
                  return "File is larger than 3MB.";
                if (e.code === "file-invalid-type") return "Invalid file type.";
                return e.message;
              })
              .join(", "),
          )
          .join("; ")
      : null;

  return (
    <div className="flex flex-col gap-4">
      <div
        {...getRootProps()}
        className={`flex items-center border-2 border-dashed rounded-md cursor-pointer flex-wrap justify-center p-6 outline-none transition-colors ${
          isDragActive ? "border-primary bg-primary/5" : "border-border"
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col gap-2 items-center text-center">
          <h6 className="font-semibold">{text ?? "Upload File"}</h6>
          <p className="text-sm text-muted-foreground">
            {isDragActive
              ? "Drop it here!"
              : "Drag and drop your file here, or click to select."}
          </p>
          {caption && (
            <p className="text-xs text-muted-foreground italic">{caption}</p>
          )}
        </div>
      </div>

      {/* Error Display */}
      {errorMessage && (
        <p className="text-sm text-destructive font-medium">{errorMessage}</p>
      )}

      {/* File Previews */}
      {value.length > 0 && (
        <div className="flex flex-col gap-2">
          {value.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="relative group"
            >
              <FilePreview file={file} />
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(file)}
                  className="absolute top-2 right-2 p-1 bg-destructive/10 text-destructive rounded-full hover:bg-destructive hover:text-white transition-all"
                >
                  <span className="sr-only">Remove</span>
                  {/* Assuming you use Lucide or similar, otherwise just 'X' */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))}

          {onRemoveAll && value.length > 1 && (
            <button
              type="button"
              onClick={onRemoveAll}
              className="text-xs text-muted-foreground hover:text-destructive self-end"
            >
              Remove All
            </button>
          )}
        </div>
      )}
    </div>
  );
}
export function FileIcon({ extension }: { extension?: string }) {
  const icon = extension
    ? (icons[extension] ?? "/icons/icon-default.svg")
    : "/icons/icon-default.svg";

  return (
    <div className="inline-flex items-center justify-center w-12 h-12 rounded-sm">
      <Image
        src={icon}
        alt={extension || "File Icon"}
        className="w-auto h-full"
        width={48}
        height={48}
      />
    </div>
  );
}

export function FilePreview({ file }: { file: File }) {
  return (
    <div className="flex flex-col items-center justify-between border border-solid rounded-sm p-1.5 shadow-sm">
      <div className="flex flex-row items-center gap-2 w-full">
        <FileIcon extension={file.name.split(".").pop()} />
        <div className="flex flex-col">
          <p className="text-sm font-medium">{file.name}</p>
          <p className="text-xs font-normal">{bytesToSize(file.size)}</p>
        </div>
      </div>
    </div>
  );
}
