"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { projectSchema, type ProjectInput } from "~/lib/validations/content";

interface ProjectFormProps {
  onSuccess?: () => void;
}

export function ProjectForm({ onSuccess }: ProjectFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const form = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: "",
      client: "",
      description: "",
      results: "",
      published: false,
    },
  });

  const onSubmit = async (data: ProjectInput) => {
    setIsSubmitting(true);
    
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create project");
      }

      const result = await response.json();
      
      toast.success("Project created successfully!");
      console.info("[project-form] Project created:", result);
      
      // Reset form
      form.reset();
      
      // Call success callback if provided
      onSuccess?.();
      
      // Navigate to blog list for now (projects page to be created)
      navigate({ to: "/blog" });
    } catch (error) {
      console.error("[project-form] Error creating project:", error);
      toast.error(error instanceof Error ? error.message : "Failed to create project");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          placeholder="Enter project title"
          {...form.register("title")}
        />
        {form.formState.errors.title && (
          <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="client">Client (Optional)</Label>
        <Input
          id="client"
          placeholder="Client name"
          {...form.register("client")}
        />
        {form.formState.errors.client && (
          <p className="text-sm text-destructive">{form.formState.errors.client.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Describe the project and your approach..."
          rows={6}
          {...form.register("description")}
        />
        {form.formState.errors.description && (
          <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="results">Results (JSON format)</Label>
        <Textarea
          id="results"
          placeholder='{"conversion_rate": "25%", "roi": "150"}'
          rows={3}
          {...form.register("results")}
        />
        <p className="text-xs text-muted-foreground">
          Enter results in JSON format with key-value pairs
        </p>
        {form.formState.errors.results && (
          <p className="text-sm text-destructive">{form.formState.errors.results.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="images">Images (comma-separated URLs)</Label>
        <Textarea
          id="images"
          placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
          rows={3}
          {...form.register("images" as any)}
          onChange={(e) => {
            const imagesArray = e.target.value.split(',').map(img => img.trim()).filter(Boolean);
            form.setValue("images" as any, imagesArray);
          }}
        />
        <p className="text-xs text-muted-foreground">
          Enter image URLs separated by commas
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="published"
          {...form.register("published")}
          className="rounded border border-input"
        />
        <Label htmlFor="published">Publish immediately</Label>
      </div>

      <div className="flex space-x-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? "Creating..." : "Create Project"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => form.reset()}
          disabled={isSubmitting}
        >
          Reset
        </Button>
      </div>
    </form>
  );
}
