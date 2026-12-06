import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/features/admin/server/require-admin";
import { createProjectSchema } from "@/features/projects/schemas/project.schema";
import { createProject } from "@/features/projects/server/project.service";

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json(
      {
        success: false,
        message: "Unauthorized.",
      },
      { status: 401 },
    );
  }

  try {
    const body: unknown = await request.json();
    const result = createProjectSchema.safeParse(body);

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

    const project = await createProject(result.data);

    return NextResponse.json(
      {
        success: true,
        message: "Project created successfully.",
        data: {
          id: String(project._id),
          title: project.title,
          slug: project.slug,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A project with this title could not be assigned a unique URL. Try a different title.",
          field: "title",
        },
        { status: 409 },
      );
    }

    console.error("POST /api/v1/admin/projects failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create project.",
      },
      { status: 500 },
    );
  }
}
