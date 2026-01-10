import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SignOutButton } from "~/components/sign-out-button";
import { BlogForm } from "~/components/forms/blog-form";
import { ProjectForm } from "~/components/forms/project-form";
import { Button } from "~/components/ui/button";

export const Route = createFileRoute("/(authenticated)/dashboard/")({
  component: DashboardIndex,
});

function DashboardIndex() {
  const { user } = Route.useRouteContext();
  const [activeTab, setActiveTab] = useState<"blog" | "project">("blog");

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Content Dashboard</h1>
        <p className="text-muted-foreground">
          Create and manage your blog posts and portfolio projects
        </p>
      </div>

      <div className="mb-6">
        <div className="flex space-x-4 border-b">
          <Button
            variant={activeTab === "blog" ? "default" : "ghost"}
            onClick={() => setActiveTab("blog")}
            className="rounded-b-none"
          >
            Blog Post
          </Button>
          <Button
            variant={activeTab === "project" ? "default" : "ghost"}
            onClick={() => setActiveTab("project")}
            className="rounded-b-none"
          >
            Project
          </Button>
        </div>
      </div>

      <div className="max-w-2xl">
        {activeTab === "blog" && <BlogForm />}
        {activeTab === "project" && <ProjectForm />}
      </div>

      <div className="mt-12 pt-8 border-t">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Logged in as: {user?.email}
          </div>
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}
