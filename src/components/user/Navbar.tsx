"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "../ui/button";
import { Menu, MoreHorizontal } from "lucide-react";
import { SidebarContent } from "./SidebarContent";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  return (
    <nav className="sticky top-0 z-50 backdrop-blur bg-background/80 border-b border-border">
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="lg:hidden">
            <Sheet
              open={isMobileMenuOpen}
              onOpenChange={setIsMobileMenuOpen}
            >
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="p-0 h-auto w-auto hover:bg-transparent"
                >
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="p-0 w-72"
              >
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <SidebarContent
                  onItemClick={() => setIsMobileMenuOpen(false)}
                />
              </SheetContent>
            </Sheet>
          </div>
          <h2 className="text-xl font-bold">Home</h2>
        </div>
        <button className="text-muted-foreground hover:text-primary transition-colors p-2">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
}
