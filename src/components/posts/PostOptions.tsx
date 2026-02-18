"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { EditPostDialog } from "./EditPostDialog";
import { DeletePostDialog } from "./DeletePostDialog";

interface PostOptionsProps {
  postId: string;
  currentTitle: string;
  currentDescription: string;
  onDeleteSuccess?: () => void; // Parent might remove it from list
  onEditSuccess?: (newData: any) => void;
}

export function PostOptions({
  postId,
  currentTitle,
  currentDescription,
  onDeleteSuccess,
  onEditSuccess,
}: PostOptionsProps) {
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="h-8 w-8 p-0"
          >
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setShowEdit(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setShowDelete(true)}
            className="text-red-600 focus:text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditPostDialog
        open={showEdit}
        onOpenChange={setShowEdit}
        postId={postId}
        currentTitle={currentTitle}
        currentDescription={currentDescription}
        onSuccess={onEditSuccess}
      />

      <DeletePostDialog
        open={showDelete}
        onOpenChange={setShowDelete}
        postId={postId}
        onSuccess={onDeleteSuccess}
      />
    </>
  );
}
