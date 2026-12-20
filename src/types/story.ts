import type {
  BudgetTag,
  IGalleryItem,
  IStoryExpenses,
  IStoryRatings,
  IStoryTips,
  StoryStatus,
} from "@/models/Story";

export interface SerializedAuthor {
  _id: string;
  name: string;
  email?: string;
  image?: string;
}

export interface SerializedPendingEdit {
  title: string;
  location: string;
  content: string;
  coverImage: string;
  gallery: IGalleryItem[];
  ratings: IStoryRatings;
  expenses: IStoryExpenses;
  tips: IStoryTips;
  submittedAt: string;
}

export interface SerializedStory {
  _id: string;
  title: string;
  slug: string;
  location: string;
  content: string;
  coverImage: string;
  gallery: IGalleryItem[];
  ratings: IStoryRatings;
  expenses: IStoryExpenses;
  tips: IStoryTips;
  authorId: string;
  author?: SerializedAuthor;
  status: StoryStatus;
  adminFeedback?: string;
  hasPendingEdit: boolean;
  pendingEdit?: SerializedPendingEdit | null;
  editFeedback?: string;
  createdAt: string;
  updatedAt: string;
}

export type { BudgetTag, StoryStatus };
