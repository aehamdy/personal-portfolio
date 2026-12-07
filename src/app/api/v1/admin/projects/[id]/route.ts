import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/features/admin/server/require-admin";
import { updateProjectSchema } from "@/features/projects/schemas/project.schema";
import {
  deleteProject,
  updateProject,
} from "@/features/projects/server/project.service";

type ProjectRouteContext = {
  params: Promise<{ id: string }>;
};

function isValidProjectId(id: string) {
  return /^[a-f\d]{24}$/i.test(id);
}

export async function PATCH(
  request: NextRequest,
  { params }: ProjectRouteContext,
) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 },
    );
  }

  try {
    const { id } = await params;

    if (!isValidProjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID." },
        { status: 400 },
      );
    }

    const body: unknown = await request.json();
    const result = updateProjectSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the project details.",
          errors: result.error.flatten(),
        },
        { status: 400 },
      );
    }

    const project = await updateProject(id, result.data);

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Project updated successfully.",
      data: {
        id: String(project._id),
        title: project.title,
        slug: project.slug,
      },
    });
  } catch (error) {
    console.error("PATCH /api/v1/admin/projects/[id] failed:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update project." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: ProjectRouteContext,
) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 },
    );
  }

  try {
    const { id } = await params;

    if (!isValidProjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID." },
        { status: 400 },
      );
    }

    const project = await deleteProject(id);

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Project deleted successfully.",
      data: { id: String(project._id) },
    });
  } catch (error) {
    console.error("DELETE /api/v1/admin/projects/[id] failed:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete project." },
      { status: 500 },
    );
  }
}
