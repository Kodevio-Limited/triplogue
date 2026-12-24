import mongoose, { Schema, Document, Model } from "mongoose";

export const BUDGET_TAGS = ["budget", "mid-range", "luxury"] as const;
export type BudgetTag = (typeof BUDGET_TAGS)[number];

export const STORY_STATUSES = [
  "draft",
  "pending",
  "approved",
  "declined",
] as const;
export type StoryStatus = (typeof STORY_STATUSES)[number];

export interface IGalleryItem {
  url: string;
  caption?: string;
}

export interface IStoryRatings {
  hygiene: number;
  safety: number;
  valueForMoney: number;
  foodQuality: number;
  overall: number;
}

export interface IStoryExpenses {
  transport: number;
  stay: number;
  food: number;
  entryFees: number;
  total: number;
  budgetTag: BudgetTag;
}

export interface IStoryTips {
  bestSeason: string;
  transportMode: string;
  localRules: string;
}

export interface IPendingEdit {
  title: string;
  location: string;
  content: string;
  coverImage: string;
  gallery: IGalleryItem[];
  ratings: IStoryRatings;
  expenses: IStoryExpenses;
  tips: IStoryTips;
  submittedAt: Date;
}

export interface IStory extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  location: string;
  content: string;
  coverImage: string;
  gallery: IGalleryItem[];
  ratings: IStoryRatings;
  expenses: IStoryExpenses;
  tips: IStoryTips;
  authorId: mongoose.Types.ObjectId;
  status: StoryStatus;
  adminFeedback?: string;
  hasPendingEdit: boolean;
  pendingEdit?: IPendingEdit | null;
  editFeedback?: string;
  likes: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const GalleryItemSchema = new Schema<IGalleryItem>(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    caption: {
      type: String,
      trim: true,
      maxlength: [200, "Caption cannot exceed 200 characters"],
      default: "",
    },
  },
  { _id: false }
);

const RatingsSchema = new Schema<IStoryRatings>(
  {
    hygiene: { type: Number, min: 0, max: 5, default: 0 },
    safety: { type: Number, min: 0, max: 5, default: 0 },
    valueForMoney: { type: Number, min: 0, max: 5, default: 0 },
    foodQuality: { type: Number, min: 0, max: 5, default: 0 },
    overall: { type: Number, min: 0, max: 5, default: 0 },
  },
  { _id: false }
);

const ExpensesSchema = new Schema<IStoryExpenses>(
  {
    transport: { type: Number, min: 0, default: 0 },
    stay: { type: Number, min: 0, default: 0 },
    food: { type: Number, min: 0, default: 0 },
    entryFees: { type: Number, min: 0, default: 0 },
    total: { type: Number, min: 0, default: 0 },
    budgetTag: {
      type: String,
      enum: BUDGET_TAGS,
      default: "mid-range",
    },
  },
  { _id: false }
);

const TipsSchema = new Schema<IStoryTips>(
  {
    bestSeason: { type: String, trim: true, maxlength: 200, default: "" },
    transportMode: { type: String, trim: true, maxlength: 200, default: "" },
    localRules: { type: String, trim: true, maxlength: 1000, default: "" },
  },
  { _id: false }
);

const PendingEditSchema = new Schema<IPendingEdit>(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    location: { type: String, trim: true, maxlength: 100, default: "" },
    content: { type: String, default: "" },
    coverImage: { type: String, trim: true, default: "" },
    gallery: { type: [GalleryItemSchema], default: [] },
    ratings: {
      type: RatingsSchema,
      default: () => ({
        hygiene: 0,
        safety: 0,
        valueForMoney: 0,
        foodQuality: 0,
        overall: 0,
      }),
    },
    expenses: {
      type: ExpensesSchema,
      default: () => ({
        transport: 0,
        stay: 0,
        food: 0,
        entryFees: 0,
        total: 0,
        budgetTag: "mid-range",
      }),
    },
    tips: {
      type: TipsSchema,
      default: () => ({
        bestSeason: "",
        transportMode: "",
        localRules: "",
      }),
    },
    submittedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const StorySchema = new Schema<IStory>(
  {
    title: {
      type: String,
      required: [true, "Story title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, "Location cannot exceed 100 characters"],
      default: "",
      index: true,
    },
    content: {
      type: String,
      default: "",
    },
    coverImage: {
      type: String,
      trim: true,
      default: "",
    },
    gallery: {
      type: [GalleryItemSchema],
      default: [],
      validate: {
        validator: (val: IGalleryItem[]) => val.length <= 12,
        message: "Gallery cannot exceed 12 images",
      },
    },
    ratings: {
      type: RatingsSchema,
      default: () => ({
        hygiene: 0,
        safety: 0,
        valueForMoney: 0,
        foodQuality: 0,
        overall: 0,
      }),
    },
    expenses: {
      type: ExpensesSchema,
      default: () => ({
        transport: 0,
        stay: 0,
        food: 0,
        entryFees: 0,
        total: 0,
        budgetTag: "mid-range",
      }),
    },
    tips: {
      type: TipsSchema,
      default: () => ({
        bestSeason: "",
        transportMode: "",
        localRules: "",
      }),
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: STORY_STATUSES,
      default: "pending",
      index: true,
    },
    adminFeedback: {
      type: String,
      trim: true,
      maxlength: [1000, "Admin feedback cannot exceed 1000 characters"],
      default: "",
    },
    hasPendingEdit: {
      type: Boolean,
      default: false,
      index: true,
    },
    pendingEdit: {
      type: PendingEditSchema,
      default: null,
    },
    editFeedback: {
      type: String,
      trim: true,
      maxlength: [1000, "Edit feedback cannot exceed 1000 characters"],
      default: "",
    },
    likes: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

function computeDerivedFields(target: {
  ratings?: IStoryRatings;
  expenses?: IStoryExpenses;
}) {
  if (target.ratings) {
    const { hygiene, safety, valueForMoney, foodQuality } = target.ratings;
    const ratedCategories = [hygiene, safety, valueForMoney, foodQuality].filter(
      (n) => typeof n === "number" && n > 0
    );
    if (ratedCategories.length > 0) {
      const avg =
        ratedCategories.reduce((sum, n) => sum + n, 0) / ratedCategories.length;
      target.ratings.overall = Math.round(avg * 10) / 10;
    } else {
      target.ratings.overall = 0;
    }
  }

  if (target.expenses) {
    const { transport = 0, stay = 0, food = 0, entryFees = 0 } = target.expenses;
    target.expenses.total =
      Math.round((transport + stay + food + entryFees) * 100) / 100;
  }
}

/**
 * Automatically compute overall rating (average of 4 categories, 1 decimal)
 * and total expenses before validation/save for both live story and pendingEdit.
 */
StorySchema.pre("validate", function () {
  computeDerivedFields(this);
  if (this.pendingEdit) {
    computeDerivedFields(this.pendingEdit);
  }
});

// Compound indexes for common queries
StorySchema.index({ status: 1, createdAt: -1 });
StorySchema.index({
  status: 1,
  location: 1,
  "expenses.budgetTag": 1,
  "ratings.overall": -1,
});
StorySchema.index({ authorId: 1, updatedAt: -1 });
StorySchema.index({ title: "text", location: "text" });

export const Story: Model<IStory> =
  mongoose.models.Story || mongoose.model<IStory>("Story", StorySchema);
