import { kisanRequest } from "./client.server";

const DETAIL_FALLBACK_BASE_URL = "https://kisanvault.com/Kisan_Vault_API_0226";

type PostRecord = Record<string, unknown>;

export interface PostDetailRecord {
  post: PostRecord;
  similar: PostRecord[];
}

function asPostRecord(value: unknown): PostRecord | null {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate && typeof candidate === "object" && !Array.isArray(candidate)
    ? (candidate as PostRecord)
    : null;
}

async function findPostInList(recordId: number, customerId: number): Promise<PostRecord | null> {
  // GetIndividualPost fails for some older rows containing null values. The list
  // endpoint returns those same rows, and this cursor puts the requested ID first.
  // Try both services and both listing types: a malformed response on one must not
  // prevent another source from supplying the listing that was clicked.
  for (const baseUrl of [undefined, DETAIL_FALLBACK_BASE_URL] as const) {
    for (const postType of ["R", "B"] as const) {
      try {
        const res = await kisanRequest<PostRecord[]>("api/Transactions/GetPostsList", {
          ...(baseUrl ? { baseUrl } : {}),
          query: {
            lCustomerId: customerId,
            sPostType: postType,
            lCategoryId: 0,
            lSubCategoryId: 0,
            lCityId: 0,
            lLocationId: 0,
            dBudgetValue: 0,
            dDistanceInKms: 0,
            sCategoryName: "",
            sSubCategoryName: "",
            lMaximumRecordId: recordId + 1,
            sRequiredDate: "",
          },
        });
        const rows = Array.isArray(res.Data) ? res.Data : [];
        const match = rows.find((row) => Number(row["Post_UID"]) === recordId);
        if (match) return match;
      } catch {
        // A broken list response should not stop the remaining sources.
      }
    }
  }
  return null;
}

export async function getPostDetailRecord(recordId: number, customerId: number): Promise<PostDetailRecord | null> {
  let detailError: unknown = null;

  // Some records exist only in the newer service. In other cases the primary
  // endpoint reports "Data Found" with Data: null, so an empty result must also
  // try the secondary service rather than showing a false "not found" message.
  for (const baseUrl of [undefined, DETAIL_FALLBACK_BASE_URL] as const) {
    try {
      const res = await kisanRequest<PostRecord | PostRecord[]>("api/Transactions/GetIndividualPost", {
        query: { lCustomerId: customerId, lRecordId: recordId },
        ...(baseUrl ? { baseUrl } : {}),
      });
      const post = asPostRecord(res.Data);
      if (post) {
        const similar = Array.isArray(post["Similar_Posts"])
          ? (post["Similar_Posts"] as PostRecord[])
          : [];
        return { post, similar };
      }
    } catch (error) {
      detailError ??= error;
    }
  }

  try {
    const post = await findPostInList(recordId, customerId);
    if (post) return { post, similar: [] };
  } catch {
    // Preserve the original detail error when neither API can supply the post.
  }
  if (detailError) throw detailError;
  return null;
}
