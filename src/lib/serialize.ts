import type {
  SerializedAuthor,
  SerializedComment,
  SerializedStory,
} from "@/types/story";

type RawAuthor = {
  _id?: { toString(): string } | string;
  name?: string;
  email?: string;
  image?: string;
};

type RawStory = {
  _id: { toString(): string } | string;
  title: string;
  slug: string;
  location?: string;
  content?: string;
  coverImage?: string;
  gallery?: Array<{ url: string; caption?: string }>;
  ratings?: {
    hygiene?: number;
    safety?: number;
    valueForMoney?: number;
    foodQuality?: number;
    overall?: number;
  };
  expenses?: {
    transport?: number;
    stay?: number;
    food?: number;
    entryFees?: number;
    total?: number;
    budgetTag?: "budget" | "mid-range" | "luxury";
  };
  tips?: {
    bestSeason?: string;
    transportMode?: string;
    localRules?: string;
  };
  authorId: { toString(): string } | string | RawAuthor;
  status: "draft" | "pending" | "approved" | "declined";
  adminFeedback?: string;
  hasPendingEdit?: boolean;
  pendingEdit?: {
    title: string;
    location?: string;
    content?: string;
    coverImage?: string;
    gallery?: Array<{ url: string; caption?: string }>;
    ratings?: {
      hygiene?: number;
      safety?: number;
      valueForMoney?: number;
      foodQuality?: number;
      overall?: number;
    };
    expenses?: {
      transport?: number;
      stay?: number;
      food?: number;
      entryFees?: number;
      total?: number;
      budgetTag?: "budget" | "mid-range" | "luxury";
    };
    tips?: {
      bestSeason?: string;
      transportMode?: string;
      localRules?: string;
    };
    submittedAt?: Date | string;
  } | null;
  editFeedback?: string;
  likes?: Array<{ toString(): string } | string>;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

export function serializeStory(doc: RawStory): SerializedStory {
  const isPopulatedAuthor =
    typeof doc.authorId === "object" &&
    doc.authorId !== null &&
    "name" in doc.authorId;

  const author: SerializedAuthor | undefined = isPopulatedAuthor
    ? {
        _id: String((doc.authorId as RawAuthor)._id ?? ""),
        name: (doc.authorId as RawAuthor).name ?? "Traveler",
        email: (doc.authorId as RawAuthor).email,
        image: (doc.authorId as RawAuthor).image ?? "",
      }
    : undefined;

  const authorId = isPopulatedAuthor
    ? String((doc.authorId as RawAuthor)._id ?? "")
    : String(doc.authorId);

  return {
    _id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    location: doc.location ?? "",
    content: doc.content ?? "",
    coverImage: doc.coverImage ?? "",
    gallery: (doc.gallery ?? []).map((item) => ({
      url: item.url,
      caption: item.caption ?? "",
    })),
    ratings: {
      hygiene: doc.ratings?.hygiene ?? 0,
      safety: doc.ratings?.safety ?? 0,
      valueForMoney: doc.ratings?.valueForMoney ?? 0,
      foodQuality: doc.ratings?.foodQuality ?? 0,
      overall: doc.ratings?.overall ?? 0,
    },
    expenses: {
      transport: doc.expenses?.transport ?? 0,
      stay: doc.expenses?.stay ?? 0,
      food: doc.expenses?.food ?? 0,
      entryFees: doc.expenses?.entryFees ?? 0,
      total: doc.expenses?.total ?? 0,
      budgetTag: doc.expenses?.budgetTag ?? "mid-range",
    },
    tips: {
      bestSeason: doc.tips?.bestSeason ?? "",
      transportMode: doc.tips?.transportMode ?? "",
      localRules: doc.tips?.localRules ?? "",
    },
    authorId,
    author,
    status: doc.status,
    adminFeedback: doc.adminFeedback ?? "",
    hasPendingEdit: Boolean(doc.hasPendingEdit && doc.pendingEdit),
    pendingEdit: doc.pendingEdit
      ? {
          title: doc.pendingEdit.title,
          location: doc.pendingEdit.location ?? "",
          content: doc.pendingEdit.content ?? "",
          coverImage: doc.pendingEdit.coverImage ?? "",
          gallery: (doc.pendingEdit.gallery ?? []).map((item) => ({
            url: item.url,
            caption: item.caption ?? "",
          })),
          ratings: {
            hygiene: doc.pendingEdit.ratings?.hygiene ?? 0,
            safety: doc.pendingEdit.ratings?.safety ?? 0,
            valueForMoney: doc.pendingEdit.ratings?.valueForMoney ?? 0,
            foodQuality: doc.pendingEdit.ratings?.foodQuality ?? 0,
            overall: doc.pendingEdit.ratings?.overall ?? 0,
          },
          expenses: {
            transport: doc.pendingEdit.expenses?.transport ?? 0,
            stay: doc.pendingEdit.expenses?.stay ?? 0,
            food: doc.pendingEdit.expenses?.food ?? 0,
            entryFees: doc.pendingEdit.expenses?.entryFees ?? 0,
            total: doc.pendingEdit.expenses?.total ?? 0,
            budgetTag: doc.pendingEdit.expenses?.budgetTag ?? "mid-range",
          },
          tips: {
            bestSeason: doc.pendingEdit.tips?.bestSeason ?? "",
            transportMode: doc.pendingEdit.tips?.transportMode ?? "",
            localRules: doc.pendingEdit.tips?.localRules ?? "",
          },
          submittedAt: doc.pendingEdit.submittedAt
            ? new Date(doc.pendingEdit.submittedAt).toISOString()
            : new Date().toISOString(),
        }
      : null,
    editFeedback: doc.editFeedback ?? "",
    likesCount: Array.isArray(doc.likes) ? doc.likes.length : 0,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

type RawComment = {
  _id: { toString(): string } | string;
  storyId: { toString(): string } | string;
  authorId: { toString(): string } | string | RawAuthor;
  content: string;
  createdAt?: Date | string;
};

export function serializeComment(doc: RawComment): SerializedComment {
  const isPopulated =
    typeof doc.authorId === "object" &&
    doc.authorId !== null &&
    "name" in doc.authorId;

  const author: SerializedAuthor | undefined = isPopulated
    ? {
        _id: String((doc.authorId as RawAuthor)._id ?? ""),
        name: (doc.authorId as RawAuthor).name ?? "Traveler",
        image: (doc.authorId as RawAuthor).image ?? "",
      }
    : undefined;

  return {
    _id: String(doc._id),
    storyId: String(doc.storyId),
    authorId: isPopulated
      ? String((doc.authorId as RawAuthor)._id ?? "")
      : String(doc.authorId),
    author,
    content: doc.content,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
  };
}
