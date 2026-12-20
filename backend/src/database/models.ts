import dynamoose from "dynamoose";

// Configure DynamoDB connection for local development or AWS
if (process.env.NODE_ENV === "local" || process.env.DYNAMODB_ENDPOINT) {
  const ddb = new dynamoose.aws.ddb.DynamoDB({
    region: process.env.AWS_REGION || "eu-west-2",
    endpoint: process.env.DYNAMODB_ENDPOINT,
  });
  dynamoose.aws.ddb.set(ddb);
}

// Profile Schema
export const ProfileSchema = new dynamoose.Schema(
  {
    id: {
      type: String,
      hashKey: true,
    },
    fullName: {
      type: String,
      required: true,
    },
    punchLine: String,
    avatarKey: String,
    linkedIn: String,
    github: String,
    stackOverflow: String,
    medium: String,
    resume: String,
    aboutMe: String,
    skills: {
      type: Array,
      schema: [String],
    },
    seoTitle: {
      type: String,
      required: true,
    },
    seoDescription: {
      type: String,
      required: true,
    },
    showRoles: {
      type: Boolean,
      default: true,
    },
    showBadges: {
      type: Boolean,
      default: true,
    },
    showAboutMe: {
      type: Boolean,
      default: true,
    },
    showExperiences: {
      type: Boolean,
      default: true,
    },
    showEducation: {
      type: Boolean,
      default: true,
    },
    showProjects: {
      type: Boolean,
      default: true,
    },
    showSkills: {
      type: Boolean,
      default: true,
    },
    showPosts: {
      type: Boolean,
      default: true,
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
  },
);

// Role Schema
export const RoleSchema = new dynamoose.Schema(
  {
    id: {
      type: String,
      hashKey: true,
    },
    profileId: {
      type: String,
      rangeKey: true,
      required: true,
      index: {
        name: "profileIdIndex",
        type: "global",
      },
    },
    value: {
      type: String,
      required: true,
    },
    order: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
  },
);

// Badge Schema
export const BadgeSchema = new dynamoose.Schema(
  {
    id: {
      type: String,
      hashKey: true,
    },
    profileId: {
      type: String,
      rangeKey: true,
      required: true,
      index: {
        name: "profileIdIndex",
        type: "global",
      },
    },
    value: String,
    label: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
  },
);

// Experience Schema
export const ExperienceSchema = new dynamoose.Schema(
  {
    id: {
      type: String,
      hashKey: true,
    },
    profileId: {
      type: String,
      rangeKey: true,
      required: true,
      index: {
        name: "profileIdIndex",
        type: "global",
      },
    },
    organization: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
  },
);

// Education Schema
export const EducationSchema = new dynamoose.Schema(
  {
    id: {
      type: String,
      hashKey: true,
    },
    profileId: {
      type: String,
      rangeKey: true,
      required: true,
      index: {
        name: "profileIdIndex",
        type: "global",
      },
    },
    institute: {
      type: String,
      required: true,
    },
    qualification: {
      type: String,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
  },
);

// Project Schema
export const ProjectSchema = new dynamoose.Schema(
  {
    id: {
      type: String,
      hashKey: true,
    },
    profileId: {
      type: String,
      rangeKey: true,
      required: true,
      index: {
        name: "profileIdIndex",
        type: "global",
      },
    },
    name: {
      type: String,
      required: true,
    },
    description: String,
    url: String,
    order: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
  },
);

// MediumPost Schema
export const MediumPostSchema = new dynamoose.Schema(
  {
    id: {
      type: String,
      hashKey: true,
    },
    profileId: {
      type: String,
      rangeKey: true,
      required: true,
      index: {
        name: "profileIdIndex",
        type: "global",
      },
    },
    title: {
      type: String,
      required: true,
    },
    link: {
      type: String,
      required: true,
    },
    description: String,
    imageUrl: String,
    publishedAt: String,
    order: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
  },
);

// Create models
export const Profile = dynamoose.model(
  process.env.DYNAMODB_PROFILES || "portfolio-profiles",
  ProfileSchema,
);

export const Role = dynamoose.model(
  process.env.DYNAMODB_ROLES || "portfolio-roles",
  RoleSchema,
);

export const Badge = dynamoose.model(
  process.env.DYNAMODB_BADGES || "portfolio-badges",
  BadgeSchema,
);

export const Experience = dynamoose.model(
  process.env.DYNAMODB_EXPERIENCES || "portfolio-experiences",
  ExperienceSchema,
);

export const Education = dynamoose.model(
  process.env.DYNAMODB_EDUCATION || "portfolio-education",
  EducationSchema,
);

export const Project = dynamoose.model(
  process.env.DYNAMODB_PROJECTS || "portfolio-projects",
  ProjectSchema,
);

export const MediumPost = dynamoose.model(
  process.env.DYNAMODB_MEDIUM_POSTS || "portfolio-medium-posts",
  MediumPostSchema,
);
