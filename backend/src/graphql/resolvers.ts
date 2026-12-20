import "reflect-metadata";
import { Resolver, Query, Mutation, Arg, ID, Ctx } from "type-graphql";
import {
  Profile,
  Role,
  Badge,
  Experience,
  Education,
  Project,
  MediumPost,
} from "../database/models.js";
import { getSignedDownloadUrl, deleteS3Object } from "../services/s3.js";
import { AuthContext } from "../types/auth.js";
import { allowPublicRead, requireAdmin } from "../auth/jwt.js";
import {
  ProfileType,
  RoleType,
  BadgeType,
  ExperienceType,
  EducationType,
  ProjectType,
  MediumPostType,
  CreateProfileInput,
  UpdateProfileInput,
  CreateRoleInput,
  UpdateRoleInput,
  CreateBadgeInput,
  UpdateBadgeInput,
  CreateExperienceInput,
  UpdateExperienceInput,
  CreateEducationInput,
  UpdateEducationInput,
  CreateProjectInput,
  UpdateProjectInput,
  CreateMediumPostInput,
  UpdateMediumPostInput,
} from "./types.js";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

@Resolver(() => ProfileType)
export class ProfileResolver {
  @Query(() => ProfileType)
  async getProfile(@Ctx() ctx: any) {
    try {
      allowPublicRead(ctx.context);

      const profiles = await Profile.query("id").exists().exec();
      if (!profiles || profiles.length === 0) {
        throw new Error("Profile not found");
      }

      const profile = profiles[0];

      // Get related data
      const [roles, badges, experiences, education, projects, mediumPosts] = await Promise.all([
        Role.query("profileId").eq(profile.id).exec(),
        Badge.query("profileId").eq(profile.id).exec(),
        Experience.query("profileId").eq(profile.id).exec(),
        Education.query("profileId").eq(profile.id).exec(),
        Project.query("profileId").eq(profile.id).exec(),
        MediumPost.query("profileId").eq(profile.id).exec(),
      ]);

      // Generate signed URLs for S3 resources
      let avatarUrl: string | undefined;
      if (profile.avatarKey && ctx.context.isPublic) {
        avatarUrl = await getSignedDownloadUrl(profile.avatarKey);
      }

      const badgesWithUrls = await Promise.all(
        badges.map(async (badge) => ({
          ...badge,
          value: badge.value ? await getSignedDownloadUrl(badge.value) : undefined,
        })),
      );

      return {
        ...profile,
        avatarUrl,
        badges: badgesWithUrls,
        roles: roles.sort((a, b) => a.order - b.order),
        experiences,
        education,
        projects: projects.sort((a, b) => a.order - b.order),
        mediumPosts: mediumPosts.sort((a, b) => a.order - b.order),
      };
    } catch (error) {
      console.error("Error fetching profile:", error);
      throw error;
    }
  }

  @Query(() => [RoleType])
  async listRoles(@Ctx() ctx: any) {
    try {
      allowPublicRead(ctx.context);
      const profiles = await Profile.query("id").exists().exec();
      if (!profiles || profiles.length === 0) {
        return [];
      }
      const roles = await Role.query("profileId").eq(profiles[0].id).exec();
      return roles.sort((a, b) => a.order - b.order);
    } catch (error) {
      console.error("Error listing roles:", error);
      throw error;
    }
  }

  @Query(() => [BadgeType])
  async listBadges(@Ctx() ctx: any) {
    try {
      allowPublicRead(ctx.context);
      const profiles = await Profile.query("id").exists().exec();
      if (!profiles || profiles.length === 0) {
        return [];
      }
      const badges = await Badge.query("profileId").eq(profiles[0].id).exec();
      return Promise.all(
        badges.map(async (badge) => ({
          ...badge,
          value: badge.value ? await getSignedDownloadUrl(badge.value) : undefined,
        })),
      );
    } catch (error) {
      console.error("Error listing badges:", error);
      throw error;
    }
  }

  @Query(() => [ExperienceType])
  async listExperiences(@Ctx() ctx: any) {
    try {
      allowPublicRead(ctx.context);
      const profiles = await Profile.query("id").exists().exec();
      if (!profiles || profiles.length === 0) {
        return [];
      }
      return await Experience.query("profileId").eq(profiles[0].id).exec();
    } catch (error) {
      console.error("Error listing experiences:", error);
      throw error;
    }
  }

  @Query(() => [EducationType])
  async listEducation(@Ctx() ctx: any) {
    try {
      allowPublicRead(ctx.context);
      const profiles = await Profile.query("id").exists().exec();
      if (!profiles || profiles.length === 0) {
        return [];
      }
      return await Education.query("profileId").eq(profiles[0].id).exec();
    } catch (error) {
      console.error("Error listing education:", error);
      throw error;
    }
  }

  @Query(() => [ProjectType])
  async listProjects(@Ctx() ctx: any) {
    try {
      allowPublicRead(ctx.context);
      const profiles = await Profile.query("id").exists().exec();
      if (!profiles || profiles.length === 0) {
        return [];
      }
      const projects = await Project.query("profileId").eq(profiles[0].id).exec();
      return projects.sort((a, b) => a.order - b.order);
    } catch (error) {
      console.error("Error listing projects:", error);
      throw error;
    }
  }

  @Query(() => [MediumPostType])
  async listMediumPosts(@Ctx() ctx: any) {
    try {
      allowPublicRead(ctx.context);
      const profiles = await Profile.query("id").exists().exec();
      if (!profiles || profiles.length === 0) {
        return [];
      }
      const posts = await MediumPost.query("profileId").eq(profiles[0].id).exec();
      return posts.sort((a, b) => a.order - b.order);
    } catch (error) {
      console.error("Error listing medium posts:", error);
      throw error;
    }
  }

  @Mutation(() => ProfileType)
  async createProfile(@Arg("input") input: CreateProfileInput, @Ctx() ctx: any) {
    try {
      requireAdmin(ctx.context);
      const id = generateId();
      const now = new Date();

      const profile = new Profile({
        id,
        ...input,
        showRoles: true,
        showBadges: true,
        showAboutMe: true,
        showExperiences: true,
        showEducation: true,
        showProjects: true,
        showSkills: true,
        showPosts: true,
        createdAt: now,
        updatedAt: now,
      });

      return await profile.save();
    } catch (error) {
      console.error("Error creating profile:", error);
      throw error;
    }
  }

  @Mutation(() => ProfileType)
  async updateProfile(
    @Arg("id", () => ID) id: string,
    @Arg("input") input: UpdateProfileInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);

      const profile = await Profile.get(id);
      if (!profile) {
        throw new Error("Profile not found");
      }

      Object.assign(profile, input);
      profile.updatedAt = new Date();
      return await profile.save();
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  }

  @Mutation(() => Boolean)
  async deleteProfile(@Arg("id", () => ID) id: string, @Ctx() ctx: any) {
    try {
      requireAdmin(ctx.context);
      await Profile.delete(id);
      return true;
    } catch (error) {
      console.error("Error deleting profile:", error);
      throw error;
    }
  }
}

@Resolver(() => RoleType)
export class RoleResolver {
  @Mutation(() => RoleType)
  async createRole(
    @Arg("profileId", () => ID) profileId: string,
    @Arg("input") input: CreateRoleInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);
      const id = generateId();
      const now = new Date();

      const role = new Role({
        id,
        profileId,
        ...input,
        createdAt: now,
        updatedAt: now,
      });

      return await role.save();
    } catch (error) {
      console.error("Error creating role:", error);
      throw error;
    }
  }

  @Mutation(() => RoleType)
  async updateRole(
    @Arg("id", () => ID) id: string,
    @Arg("input") input: UpdateRoleInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);

      const role = await Role.get(id);
      if (!role) {
        throw new Error("Role not found");
      }

      Object.assign(role, input);
      role.updatedAt = new Date();
      return await role.save();
    } catch (error) {
      console.error("Error updating role:", error);
      throw error;
    }
  }

  @Mutation(() => Boolean)
  async deleteRole(@Arg("id", () => ID) id: string, @Ctx() ctx: any) {
    try {
      requireAdmin(ctx.context);
      await Role.delete(id);
      return true;
    } catch (error) {
      console.error("Error deleting role:", error);
      throw error;
    }
  }
}

@Resolver(() => BadgeType)
export class BadgeResolver {
  @Mutation(() => BadgeType)
  async createBadge(
    @Arg("profileId", () => ID) profileId: string,
    @Arg("input") input: CreateBadgeInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);
      const id = generateId();
      const now = new Date();

      const badge = new Badge({
        id,
        profileId,
        ...input,
        createdAt: now,
        updatedAt: now,
      });

      return await badge.save();
    } catch (error) {
      console.error("Error creating badge:", error);
      throw error;
    }
  }

  @Mutation(() => BadgeType)
  async updateBadge(
    @Arg("id", () => ID) id: string,
    @Arg("input") input: UpdateBadgeInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);

      const badge = await Badge.get(id);
      if (!badge) {
        throw new Error("Badge not found");
      }

      Object.assign(badge, input);
      badge.updatedAt = new Date();
      return await badge.save();
    } catch (error) {
      console.error("Error updating badge:", error);
      throw error;
    }
  }

  @Mutation(() => Boolean)
  async deleteBadge(@Arg("id", () => ID) id: string, @Ctx() ctx: any) {
    try {
      requireAdmin(ctx.context);

      const badge = await Badge.get(id);
      if (badge?.value) {
        await deleteS3Object(badge.value);
      }

      await Badge.delete(id);
      return true;
    } catch (error) {
      console.error("Error deleting badge:", error);
      throw error;
    }
  }
}

@Resolver(() => ExperienceType)
export class ExperienceResolver {
  @Mutation(() => ExperienceType)
  async createExperience(
    @Arg("profileId", () => ID) profileId: string,
    @Arg("input") input: CreateExperienceInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);
      const id = generateId();
      const now = new Date();

      const experience = new Experience({
        id,
        profileId,
        ...input,
        createdAt: now,
        updatedAt: now,
      });

      return await experience.save();
    } catch (error) {
      console.error("Error creating experience:", error);
      throw error;
    }
  }

  @Mutation(() => ExperienceType)
  async updateExperience(
    @Arg("id", () => ID) id: string,
    @Arg("input") input: UpdateExperienceInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);

      const experience = await Experience.get(id);
      if (!experience) {
        throw new Error("Experience not found");
      }

      Object.assign(experience, input);
      experience.updatedAt = new Date();
      return await experience.save();
    } catch (error) {
      console.error("Error updating experience:", error);
      throw error;
    }
  }

  @Mutation(() => Boolean)
  async deleteExperience(@Arg("id", () => ID) id: string, @Ctx() ctx: any) {
    try {
      requireAdmin(ctx.context);
      await Experience.delete(id);
      return true;
    } catch (error) {
      console.error("Error deleting experience:", error);
      throw error;
    }
  }
}

@Resolver(() => EducationType)
export class EducationResolver {
  @Mutation(() => EducationType)
  async createEducation(
    @Arg("profileId", () => ID) profileId: string,
    @Arg("input") input: CreateEducationInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);
      const id = generateId();
      const now = new Date();

      const education = new Education({
        id,
        profileId,
        ...input,
        createdAt: now,
        updatedAt: now,
      });

      return await education.save();
    } catch (error) {
      console.error("Error creating education:", error);
      throw error;
    }
  }

  @Mutation(() => EducationType)
  async updateEducation(
    @Arg("id", () => ID) id: string,
    @Arg("input") input: UpdateEducationInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);

      const education = await Education.get(id);
      if (!education) {
        throw new Error("Education not found");
      }

      Object.assign(education, input);
      education.updatedAt = new Date();
      return await education.save();
    } catch (error) {
      console.error("Error updating education:", error);
      throw error;
    }
  }

  @Mutation(() => Boolean)
  async deleteEducation(@Arg("id", () => ID) id: string, @Ctx() ctx: any) {
    try {
      requireAdmin(ctx.context);
      await Education.delete(id);
      return true;
    } catch (error) {
      console.error("Error deleting education:", error);
      throw error;
    }
  }
}

@Resolver(() => ProjectType)
export class ProjectResolver {
  @Mutation(() => ProjectType)
  async createProject(
    @Arg("profileId", () => ID) profileId: string,
    @Arg("input") input: CreateProjectInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);
      const id = generateId();
      const now = new Date();

      const project = new Project({
        id,
        profileId,
        ...input,
        createdAt: now,
        updatedAt: now,
      });

      return await project.save();
    } catch (error) {
      console.error("Error creating project:", error);
      throw error;
    }
  }

  @Mutation(() => ProjectType)
  async updateProject(
    @Arg("id", () => ID) id: string,
    @Arg("input") input: UpdateProjectInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);

      const project = await Project.get(id);
      if (!project) {
        throw new Error("Project not found");
      }

      Object.assign(project, input);
      project.updatedAt = new Date();
      return await project.save();
    } catch (error) {
      console.error("Error updating project:", error);
      throw error;
    }
  }

  @Mutation(() => Boolean)
  async deleteProject(@Arg("id", () => ID) id: string, @Ctx() ctx: any) {
    try {
      requireAdmin(ctx.context);
      await Project.delete(id);
      return true;
    } catch (error) {
      console.error("Error deleting project:", error);
      throw error;
    }
  }
}

@Resolver(() => MediumPostType)
export class MediumPostResolver {
  @Mutation(() => MediumPostType)
  async createMediumPost(
    @Arg("profileId", () => ID) profileId: string,
    @Arg("input") input: CreateMediumPostInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);
      const id = generateId();
      const now = new Date();

      const post = new MediumPost({
        id,
        profileId,
        ...input,
        createdAt: now,
        updatedAt: now,
      });

      return await post.save();
    } catch (error) {
      console.error("Error creating medium post:", error);
      throw error;
    }
  }

  @Mutation(() => MediumPostType)
  async updateMediumPost(
    @Arg("id", () => ID) id: string,
    @Arg("input") input: UpdateMediumPostInput,
    @Ctx() ctx: any,
  ) {
    try {
      requireAdmin(ctx.context);

      const post = await MediumPost.get(id);
      if (!post) {
        throw new Error("Medium post not found");
      }

      Object.assign(post, input);
      post.updatedAt = new Date();
      return await post.save();
    } catch (error) {
      console.error("Error updating medium post:", error);
      throw error;
    }
  }

  @Mutation(() => Boolean)
  async deleteMediumPost(@Arg("id", () => ID) id: string, @Ctx() ctx: any) {
    try {
      requireAdmin(ctx.context);
      await MediumPost.delete(id);
      return true;
    } catch (error) {
      console.error("Error deleting medium post:", error);
      throw error;
    }
  }
}
