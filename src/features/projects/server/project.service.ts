import { connectToDatabase } from "@/lib/db/connection";
import ProjectModel from "./project.model";
import {
  CreateProjectInput,
  Project,
  UpdateProjectInput,
} from "../types/project.types";
import { generateProjectSlug } from "../utils/generate-project-slug";

// PUBLIC QUERIES
export async function getFeaturedProjects(limit = 3) {
  await connectToDatabase();

  return ProjectModel.find({
    status: "published",
    isFeatured: true,
  })
    .select("_id title slug summary thumbnail technologies colorTheme")
    .sort({ order: 1, publishedAt: -1 })
    .limit(limit)
    .lean()
    .exec();
}

export async function getPublishedProjects() {
  await connectToDatabase();

  return ProjectModel.find({ status: "published" })
    .sort({
      order: 1,
      publishedAt: -1,
    })
    .lean()
    .exec();
}

export async function getPublishedProjectBySlug(slug: string) {
  await connectToDatabase();

  return ProjectModel.findOne({ slug, status: "published" }).lean().exec();
}

export async function getAdjacentPublishedProjects(order: number) {
  await connectToDatabase();

  const [previousProject, nextProject] = await Promise.all([
    ProjectModel.findOne({
      status: "published",
      order: { $lt: order },
    })
      .sort({ order: -1 })
      .lean()
      .exec(),

    ProjectModel.findOne({
      status: "published",
      order: { $gt: order },
    })
      .sort({ order: 1 })
      .lean()
      .exec(),
  ]);

  return {
    previousProject,
    nextProject,
  };
}

export type AdminProjectFilters = {
  status?: Project["status"];
  search?: string;
};

// ADMIN QUERIES
export async function getAdminProjects({
  status,
  search,
}: AdminProjectFilters = {}) {
  await connectToDatabase();

  const filter: {
    status?: Project["status"];
    $or?: Array<Record<string, { $regex: string; $options: string }>>;
  } = {};

  if (status) {
    filter.status = status;
  }

  const normalizedSearch = search?.trim();

  if (normalizedSearch) {
    const escapedSearch = normalizedSearch.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&",
    );

    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { slug: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  return ProjectModel.find(filter)
    .sort({ order: 1, updatedAt: -1 })
    .lean()
    .exec();
}

export async function getProjectById(id: string) {
  await connectToDatabase();

  return ProjectModel.findById(id).lean().exec();
}

// Mutations
export async function createProject(data: CreateProjectInput) {
  await connectToDatabase();

  const baseSlug = generateProjectSlug(data.title);

  const projectData = {
    ...data,
    ...(data.status === "published" && !data.publishedAt
      ? { publishedAt: new Date() }
      : {}),
  };

  // Retry with a suffix if the generated slug already exists.
  // The MongoDB unique index protects against concurrent requests.
  for (let attempt = 0; attempt < 100; attempt++) {
    const suffix = attempt === 0 ? "" : `-${attempt + 1}`;

    const slug = `${baseSlug
      .slice(0, 180 - suffix.length)
      .replace(/-+$/g, "")}${suffix}`;

    try {
      return await ProjectModel.create({
        ...projectData,
        slug,
      });
    } catch (error) {
      const isDuplicateKeyError =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000;

      if (!isDuplicateKeyError) {
        throw error;
      }
    }
  }

  throw new Error("Unable to generate a unique project slug.");
}

export async function updateProject(id: string, data: UpdateProjectInput) {
  await connectToDatabase();

  if (Object.keys(data).length === 0) {
    throw new Error("At least one field must be provided for an update.");
  }

  const existingProject = await ProjectModel.findById(id);

  if (!existingProject) {
    return null;
  }

  const updateData: UpdateProjectInput = { ...data };

  // Set the publication date the first time a project is published.
  if (
    data.status === "published" &&
    existingProject.status !== "published" &&
    !data.publishedAt
  ) {
    updateData.publishedAt = new Date();
  }

  return ProjectModel.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true },
  ).exec();
}

export async function deleteProject(id: string) {
  await connectToDatabase();

  return ProjectModel.findByIdAndDelete(id).exec();
}
