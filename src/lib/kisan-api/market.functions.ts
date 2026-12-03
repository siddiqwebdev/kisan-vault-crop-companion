import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import type {
  KisanExpenseSummary,
  KisanFarmItem,
  KisanMandiItem,
  KisanMasterItem,
  KisanPostCard,
  KisanTempleItem,
  KisanTopCategory,
} from "./types";

function mapMaster(r: Record<string, unknown>, norm: (v: unknown) => string | null): KisanMasterItem {
  return {
    code: Number(r["Mst_Code"] ?? 0),
    name: String(r["Mst_Desc"] ?? "").trim(),
    parentCode: r["Parent_Code"] != null ? Number(r["Parent_Code"]) : null,
    image: norm(r["Image_path"]),
    postType: typeof r["Post_Type"] === "string" ? r["Post_Type"] : null,
  };
}

function mapPost(r: Record<string, unknown>, norm: (v: unknown) => string | null): KisanPostCard {
  const imgs: string[] = [];
  const details = Array.isArray(r["Image_Details"]) ? (r["Image_Details"] as Record<string, unknown>[]) : [];
  for (const d of details) {
    if (String(d["Media_Type"] ?? "Image").toLowerCase().includes("video")) continue;
    const u = norm(d["Image_URL"]);
    if (u) imgs.push(u);
  }
  if (!imgs.length) {
    const fallback = norm(r["Image_URL"]);
    if (fallback) imgs.push(fallback);
  }
  return {
    id: Number(r["Post_UID"] ?? 0),
    custId: Number(r["Cust_UID"] ?? 0),
    sellerName: String(r["Cust_Name"] ?? r["Created_By_Cust_Name"] ?? "Farmer").trim(),
    mobile: String(r["Mobile_No"] ?? r["Created_By_Mobile_No"] ?? "").trim(),
    whatsapp: String(r["Whats_App_No"] ?? "").trim(),
    postType: String(r["Post_Type"] ?? "B").toUpperCase() === "R" ? "R" : "B",
    serviceId: Number(r["Service_UID"] ?? 0),
    serviceName: String(r["Service_Desc"] ?? "").trim(),
    subServiceId: Number(r["Sub_Service_UID"] ?? 0),
    subServiceName: String(r["Sub_Service_Desc"] ?? "").trim(),
    cityName: String(r["City_Name"] ?? "").trim(),
    locationName: String(r["Location_Name"] ?? "").trim(),
    farmLocation: String(r["Farm_Location"] ?? "").trim(),
    callForPrice: String(r["Call_For_Price"] ?? "N").toUpperCase() === "Y",
    unitPrice: Number(r["Unit_Price"] ?? 0),
    qtyType: String(r["Qty_Type_Desc"] ?? "").trim(),
    qtyAvailable: Number(r["Qty_Available"] ?? 0),
    shortDesc: String(r["Short_Desc"] ?? "").trim(),
    qualityDesc: String(r["Quality_Desc"] ?? "").trim(),
    availableDate: String(r["Available_Date"] ?? "").slice(0, 10),
    wishlist: String(r["Wishlist_Status"] ?? "No").toLowerCase() === "yes",
    availabilityStatus: String(r["Availability_Status"] ?? "Available").trim(),
    images: imgs,
    sellerLocation: String(r["Created_By_Location"] ?? "").trim(),
    sellerProfession: String(r["Created_By_Professsion_Type"] ?? "").trim(),
    helpedFarmers: Number(r["Helped_Farmers"] ?? 0),
  };
}

export const kisanGetActiveSearchData = createServerFn({ method: "GET" }).handler(async () => {
  const { getActiveSearchData } = await import("./active-filters.server");
  setResponseHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  return getActiveSearchData();
});

export const kisanGetCategories = createServerFn({ method: "GET" }).handler(async () => {
  const { kisanRequest, getDefaultCustomerId, normalizeKisanImageUrl } = await import("./client.server");
  setResponseHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  const custId = await getDefaultCustomerId();
  const [services, top] = await Promise.all([
    kisanRequest<Record<string, unknown>[]>("api/Transactions/GetMasters", {
      query: { sMasterType: "Service", lCustomerId: custId, lParentMasterId: 0, lSubServiceId: 0 },
    }),
    kisanRequest<Record<string, unknown>[]>("api/Transactions/GetTopCategoryDetails", {
      query: { lCustomerId: custId },
    }),
  ]);
  const categories = (Array.isArray(services.Data) ? services.Data : []).map((r) => mapMaster(r, normalizeKisanImageUrl));
  const topCategories: KisanTopCategory[] = (Array.isArray(top.Data) ? top.Data : []).map((r) => ({
    Post_Type: String(r["Post_Type"] ?? "B"),
    Service_UID: Number(r["Service_UID"] ?? 0),
    Service_Desc: String(r["Service_Desc"] ?? "").trim(),
    Image_path: normalizeKisanImageUrl(r["Image_path"]) ?? "",
    Posts_Count: Number(r["Posts_Count"] ?? 0),
  }));
  return { categories, topCategories };
});

export const kisanGetMastersList = createServerFn({ method: "GET" })
  .inputValidator(
    z.object({
      masterType: z.enum(["Service", "Sub_Service", "Country", "State", "District", "City", "Location", "Qty_Type", "Quality_Type", "Exp_Category", "Expense", "Farm_Category"]),
      parentId: z.number().int().min(0).default(0),
    }),
  )
  .handler(async ({ data }) => {
    const { kisanRequest, getDefaultCustomerId, normalizeKisanImageUrl } = await import("./client.server");
    setResponseHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    const custId = await getDefaultCustomerId();
    const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetMasters", {
      query: { sMasterType: data.masterType, lCustomerId: custId, lParentMasterId: data.parentId, lSubServiceId: 0 },
    });
    return (Array.isArray(res.Data) ? res.Data : []).map((r) => mapMaster(r, normalizeKisanImageUrl));
  });

export const kisanGetPosts = createServerFn({ method: "GET" })
  .inputValidator(
    z.object({
      customerId: z.number().int().min(0).default(0),
      postType: z.enum(["B", "R"]).default("B"),
      categoryId: z.number().int().min(0).default(0),
      subCategoryId: z.number().int().min(0).default(0),
      countryId: z.number().int().min(0).default(0),
      stateId: z.number().int().min(0).default(0),
      districtId: z.number().int().min(0).default(0),
      cityId: z.number().int().min(0).default(0),
      locationId: z.number().int().min(0).default(0),
      budget: z.number().min(0).default(0),
      search: z.string().max(100).default(""),
      maxRecordId: z.number().int().min(0).default(0),
      offset: z.number().int().min(0).default(0),
      pageSize: z.number().int().min(1).max(50).default(12),
    }),
  )
  .handler(async ({ data }) => {
    const { kisanRequest, getDefaultCustomerId, normalizeKisanImageUrl } = await import("./client.server");
    const custId = data.customerId > 0 ? data.customerId : await getDefaultCustomerId();
    const { apiLocationId, isActivePost, numericLocationId } = await import("./active-filters");
    const needsAncestorFilter = (data.countryId > 0 || data.stateId > 0 || data.districtId > 0) && data.cityId === 0 && data.locationId === 0;
    let allowedTowns: Set<number> | null = null;
    if (needsAncestorFilter) {
      const { getActiveSearchData } = await import("./active-filters.server");
      const index = await getActiveSearchData();
      const locById = new Map(index.locations.map((l) => [l.id, l]));
      allowedTowns = new Set<number>();
      for (const loc of index.locations) {
        if (loc.level !== "town") continue;
        const dist = loc.parent_id ? locById.get(loc.parent_id) : undefined;
        const state = dist?.parent_id ? locById.get(dist.parent_id) : undefined;
        const country = state?.parent_id ? locById.get(state.parent_id) : undefined;
        if (data.districtId && numericLocationId(dist?.id ?? "") !== data.districtId) continue;
        if (data.stateId && numericLocationId(state?.id ?? "") !== data.stateId) continue;
        if (data.countryId && numericLocationId(country?.id ?? "") !== data.countryId) continue;
        allowedTowns.add(numericLocationId(loc.id));
      }
      if (!allowedTowns.size) return { items: [], hasMore: false, nextCursor: 0, nextOffset: data.offset };
    }
    const rows: Record<string, unknown>[] = [];
    let hasMore = false;
    let nextCursor = 0;
    let nextOffset = data.offset;

    if (data.postType === "B") {
      // The primary broad Buy request is known to return no rows or fail on
      // malformed records. Go straight to the isolated, working fallback rather
      // than making users wait for a request that cannot produce the listings.
      const { getBuyPostsPage } = await import("./buy-posts.server");
      let scanOffset = data.offset;
      let upstreamHasMore = true;
      for (let step = 0; step < 5 && rows.length < data.pageSize && upstreamHasMore; step++) {
        const page = await getBuyPostsPage(
          { ...data, customerId: custId },
          { offset: scanOffset, pageSize: data.pageSize },
        );
        for (const row of page.rows) {
          if (!isActivePost(row["Availability_Status"])) continue;
          if (allowedTowns && !allowedTowns.has(Number(row["City_Code"] ?? 0))) continue;
          rows.push(row);
        }
        scanOffset = page.nextOffset;
        upstreamHasMore = page.hasMore;
      }
      hasMore = rows.length > data.pageSize || upstreamHasMore;
      nextOffset = scanOffset;
    } else {
      const seen = new Set<number>();
      let cursor = data.maxRecordId;
      const maxPages = needsAncestorFilter ? 6 : 1;
      let upstreamExhausted = true;
      for (let pageIndex = 0; pageIndex < maxPages && rows.length <= data.pageSize; pageIndex++) {
        const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetPostsList", {
          query: {
            lCustomerId: custId,
            sPostType: data.postType,
            lCategoryId: data.categoryId,
            lSubCategoryId: data.subCategoryId,
            lCityId: data.cityId,
            lLocationId: data.locationId,
            dBudgetValue: data.budget,
            dDistanceInKms: 0,
            sCategoryName: "",
            sSubCategoryName: data.search.trim(),
            lMaximumRecordId: cursor,
            sRequiredDate: "",
          },
        });
        const page = Array.isArray(res.Data) ? res.Data : [];
        const fresh = page.filter((r) => Number(r["Post_UID"]) > 0 && !seen.has(Number(r["Post_UID"])));
        if (!fresh.length) {
          upstreamExhausted = true;
          break;
        }
        for (const row of fresh) {
          const id = Number(row["Post_UID"]);
          seen.add(id);
          if (!isActivePost(row["Availability_Status"])) continue;
          if (allowedTowns && !allowedTowns.has(Number(row["City_Code"] ?? 0))) continue;
          rows.push(row);
        }
        upstreamExhausted = page.length < 50;
        if (upstreamExhausted) break;
        const next = Math.min(...fresh.map((r) => Number(r["Post_UID"])));
        if (cursor && next >= cursor) {
          upstreamExhausted = true;
          break;
        }
        cursor = next;
      }
      const pageRows = rows.slice(0, data.pageSize);
      hasMore = rows.length > data.pageSize || !upstreamExhausted;
      const lastId = pageRows.length ? Math.min(...pageRows.map((r) => Number(r["Post_UID"] ?? 0))) : 0;
      nextCursor = lastId > 0 ? lastId : cursor;
      void apiLocationId;
      return {
        items: pageRows.map((r) => mapPost(r, normalizeKisanImageUrl)),
        hasMore,
        nextCursor,
        nextOffset: 0,
      };
    }
    void apiLocationId;
    return {
      items: rows.slice(0, data.pageSize).map((r) => mapPost(r, normalizeKisanImageUrl)),
      hasMore,
      nextCursor,
      nextOffset,
    };
  });

export const kisanGetPostDetail = createServerFn({ method: "GET" })
  .inputValidator(z.object({ recordId: z.number().int().positive(), customerId: z.number().int().min(0).default(0) }))
  .handler(async ({ data }) => {
    const { getDefaultCustomerId, normalizeKisanImageUrl } = await import("./client.server");
    const { getPostDetailRecord } = await import("./post-detail.server");
    const custId = data.customerId > 0 ? data.customerId : await getDefaultCustomerId();
    const result = await getPostDetailRecord(data.recordId, custId);
    if (!result) return null;
    return {
      post: mapPost(result.post, normalizeKisanImageUrl),
      similar: result.similar.map((r) => mapPost(r, normalizeKisanImageUrl)),
    };
  });

export const kisanGetMandiSheets = createServerFn({ method: "GET" })
  .inputValidator(z.object({ stateId: z.number().int().min(0).default(0), districtId: z.number().int().min(0).default(0), search: z.string().max(100).default("") }))
  .handler(async ({ data }) => {
    const { kisanRequest, getDefaultCustomerId, normalizeKisanImageUrl } = await import("./client.server");
    const custId = await getDefaultCustomerId();
    const res = await kisanRequest<Record<string, unknown>[]>("api/OtherTransactions/GetMandiImageDetails", {
      query: { lCustomerId: custId, sLikeSearch: data.search.trim(), sUploadDate: "", lStateId: data.stateId, lDistrictId: data.districtId, lRecordId: 0 },
    });
    const items: KisanMandiItem[] = (Array.isArray(res.Data) ? res.Data : []).map((r) => ({
      id: Number(r["Rec_ID"] ?? 0),
      marketName: String(r["Market_Desc"] ?? "Mandi").trim(),
      date: String(r["Image_Date"] ?? "").slice(0, 10),
      districtName: String(r["District_Name"] ?? "").trim(),
      stateName: String(r["State_Name"] ?? "").trim(),
      mapUrl: String(r["URL"] ?? "").trim(),
      imageUrl: normalizeKisanImageUrl(r["Image_URL"]),
    }));
    return items;
  });

export const kisanGetFarms = createServerFn({ method: "GET" })
  .inputValidator(z.object({ customerId: z.number().int().min(0).default(0) }))
  .handler(async ({ data }) => {
    const { kisanRequest, getDefaultCustomerId } = await import("./client.server");
    const custId = data.customerId > 0 ? data.customerId : await getDefaultCustomerId();
    const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetFarmsList", {
      query: { lCustomerId: custId, lMaximumRecordId: 0 },
    });
    const items: KisanFarmItem[] = (Array.isArray(res.Data) ? res.Data : []).map((r) => ({
      id: Number(r["Rec_ID"] ?? r["Farm_UID"] ?? 0),
      name: String(r["Farm_Name"] ?? "Farm").trim(),
      details: String(r["Farm_Details"] ?? "").trim(),
      area: Number(r["Farm_Area"] ?? 0),
      location: String(r["Farm_Location"] ?? "").trim(),
    }));
    return items;
  });

export const kisanAddFarm = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      customerId: z.number().int().positive(),
      farmName: z.string().trim().min(2).max(120),
      farmDetails: z.string().trim().max(500).default(""),
      farmArea: z.number().positive(),
      farmLocation: z.string().trim().min(2).max(200),
    }),
  )
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const now = new Date().toISOString().slice(0, 19).replace("T", " ");
    const res = await kisanRequest<Record<string, unknown>>("api/Transactions/PostFarmMaster", {
      method: "POST",
      body: {
        cust_UID: data.customerId,
        farm_Name: data.farmName,
        farm_Details: data.farmDetails,
        farm_Area: data.farmArea,
        farm_Location: data.farmLocation,
        geo_Latitude: 0,
        geo_Longitude: 0,
        mapping_Process: "Manual",
        mapping_Type: "Acres",
        farm_Area_By_App: data.farmArea,
        created_By: String(data.customerId),
        created_Date: now,
        updated_By: String(data.customerId),
        updated_Date: now,
      },
    });
    return { ok: res.Status === 200, message: res.Message ?? "Saved" };
  });

export const kisanGetExpenseSummary = createServerFn({ method: "GET" })
  .inputValidator(z.object({ customerId: z.number().int().min(0).default(0), recordId: z.number().int().min(0).default(0) }))
  .handler(async ({ data }) => {
    const { kisanRequest, getDefaultCustomerId } = await import("./client.server");
    const custId = data.customerId > 0 ? data.customerId : await getDefaultCustomerId();
    const res = await kisanRequest<Record<string, unknown>>("api/Transactions/GetExpenseSummary", {
      query: { lCustomerId: custId, lRecordId: data.recordId },
    });
    const d = res.Data && typeof res.Data === "object" ? res.Data : {};
    const mapRows = (arr: unknown) =>
      Array.isArray(arr)
        ? (arr as Record<string, unknown>[]).map((x) => ({
            code: Number(x["Sub_Category_Code"] ?? 0),
            label: String(x["Sub_Category_Desc"] ?? "Other").trim(),
            amount: Number(x["Amount"] ?? 0),
          }))
        : [];
    const summary: KisanExpenseSummary = {
      income: Number(d["Income_Amount"] ?? 0),
      expense: Number(d["Expense_Amount"] ?? 0),
      balance: Number(d["Balance_Amount"] ?? 0),
      balanceType: String(d["Balance_Type"] ?? ""),
      incomeItems: mapRows(d["Income_Details"]),
      expenseItems: mapRows(d["Expense_Details"]),
    };
    return summary;
  });

export const kisanReportCropDisease = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      customerId: z.number().int().positive(),
      cropCategory: z.string().trim().min(2).max(100),
      cropAge: z.number().int().min(0).max(3650),
      description: z.string().trim().min(5).max(1000),
      sinceDays: z.number().int().min(0).max(365),
    }),
  )
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const now = new Date().toISOString().slice(0, 19).replace("T", " ");
    const res = await kisanRequest<Record<string, unknown>>("api/OtherTransactions/PostCropDiseaseDetails", {
      method: "POST",
      body: {
        cust_UID: data.customerId,
        crop_Category: data.cropCategory,
        crop_Code: 0,
        crop_Age: data.cropAge,
        disease_Description: data.description,
        since_How_Long: data.sinceDays,
        created_By: String(data.customerId),
        created_Date: now,
        updated_By: String(data.customerId),
        updated_Date: now,
      },
    });
    return { ok: res.Status === 200, message: res.Message ?? "Submitted" };
  });

export const kisanGetTemples = createServerFn({ method: "GET" })
  .inputValidator(z.object({ search: z.string().max(100).default("") }))
  .handler(async ({ data }) => {
    const { kisanRequest, getDefaultCustomerId, normalizeKisanImageUrl } = await import("./client.server");
    const custId = await getDefaultCustomerId();
    const res = await kisanRequest<Record<string, unknown>[]>("api/OtherTransactions/GetTempleDetails", {
      query: { lCustomerId: custId, sLikeSearch: data.search.trim(), lStateId: 0, lDistrictId: 0, lRecordId: 0 },
    });
    const items: KisanTempleItem[] = (Array.isArray(res.Data) ? res.Data : []).map((r) => ({
      id: Number(r["Rec_ID"] ?? r["Temple_UID"] ?? 0),
      name: String(r["Temple_Name"] ?? r["Temple_Desc"] ?? "Temple").trim(),
      location: String(r["Location_Name"] ?? r["Address"] ?? "").trim(),
      districtName: String(r["District_Name"] ?? "").trim(),
      stateName: String(r["State_Name"] ?? "").trim(),
      imageUrl: normalizeKisanImageUrl(r["Image_URL"]),
    }));
    return items;
  });