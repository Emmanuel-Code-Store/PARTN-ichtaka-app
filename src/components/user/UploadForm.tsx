"use client";

import { useState, DragEvent, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input, TextArea } from "@/components/ui/input";
import { CheckCircle2, RefreshCcw } from "lucide-react";
import { useCloudinaryUpload } from "@/hooks/useCloudinaryUpload";
import { toast } from "sonner";
import {
  createPostDefaultValues,
  CreatePostFormValues,
  createPostSchema,
} from "@/schemas/post-schemas/create-post.schema";
import usePostEndpoints from "@/hooks/usePostEndpoints";
import { File, FileUpload } from "../ui/file-upload";
import {
  FormSelect,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

export const UploadForm = () => {
  const [files, setFiles] = useState<File[]>([]);
  const { uploadFile } = useCloudinaryUpload();
  const { createPost } = usePostEndpoints();
  const severityOptions = [
    { label: "Low", value: "low" },
    { label: "Medium", value: "medium" },
    { label: "High", value: "high" },
    { label: "Critical", value: "critical" },
  ];
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
  } = useForm<CreatePostFormValues>({
    resolver: zodResolver(createPostSchema),
    defaultValues: createPostDefaultValues,
  });

  const handleDrop = useCallback((file: File[]) => {
    if (file.length > 0) {
      setFiles(file);
    }
  }, []);

  const onSubmit = useCallback(
    async (data: CreatePostFormValues) => {
      if (files.length === 0) {
        toast.error("No files selected");
        return;
      }
      const file = files[files.length - 1];
      const toastId = toast.loading("Preparing upload...");

      try {
        const uploadedUrl = await uploadFile(file, (percent) => {
          toast.loading(`Uploading... ${percent}%`, { id: toastId });
        });
        const success = await createPost({
          ...data,
          file_url: uploadedUrl,
          file_type: file.type.startsWith("image") ? "image" : "video",
        });
        if (success) {
          toast.success("Post uploaded successfully", { id: toastId });
          reset(createPostDefaultValues);
          setFiles([]);
        }
      } catch (error) {
        toast.error("Failed to upload post", { id: toastId });
      }
    },
    [files, uploadFile, reset],
  );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 p-4 border rounded-md bg-secondary/10"
    >
      <div>
        <Input
          placeholder="Title for the report..."
          label="Title"
          {...register("title")}
          error={errors.title?.message}
        />
      </div>

      <div className="flex flex-col gap-2">
        <TextArea
          placeholder="Description of the incident..."
          label="Description"
          {...register("description")}
          className="w-full p-2 border rounded bg-background border-white/40"
          rows={4}
          error={errors.description?.message}
        />
      </div>

      <div>
        <Input
          label="Source"
          placeholder="Input a source for confirmation (optional)"
          {...register("source_url")}
          error={errors.source_url?.message}
        />
      </div>

      <div className="flex gap-4">
        <div className="flex-1">
          <Controller
            control={control}
            name="severity"
            render={({ field }) => (
              <FormSelect
                options={severityOptions}
                label="Severity"
                placeholder="Select severity level"
                error={errors.severity?.message}
                {...field}
              />
            )}
          />
        </div>
        <div className="flex-1">
          <Input
            placeholder="Location (Optional)"
            label="Location"
            {...register("location")}
            error={errors.location?.message}
          />
        </div>
      </div>

      <FileUpload
        value={files}
        onRemoveAll={() => {
          setFiles([]);
        }}
        onRemove={(file) => {
          setFiles(files.filter((f) => f !== file));
        }}
        onDrop={handleDrop}
      />

      <Button
        type="submit"
        className="w-full"
      >
        Post Incident
      </Button>
    </form>
  );
};
