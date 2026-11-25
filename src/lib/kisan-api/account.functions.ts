import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { KisanChatMessage, KisanChatThread, KisanPostCard, KisanUserProfile } from "./types";

function mapProfile(r: Record<string, unknown>): KisanUserProfile {
  return {
    Cust_UID: Number(r["Cust_UID"] ?? 0),
    Profession_Code: Number(r["Profession_Code"] ?? 0),
    Profession_Desc: String(r["Profession_Desc"] ?? "").trim(),
    Mobile_No: String(r["Mobile_No"] ?? "").trim(),
    Cust_Name: String(r["Cust_Name"] ?? "").trim(),
    Cust_Last_Name: String(r["Cust_Last_Name"] ?? "").trim(),
    Email_ID: String(r["Email_ID"] ?? "").trim(),
    Gender: String(r["Gender"] ?? "").trim(),
    DOB: String(r["DOB"] ?? "").slice(0, 10),
    City_Code: Number(r["City_Code"] ?? 0),
    City_Desc: String(r["City_Desc"] ?? "").trim(),
    Location_Code: Number(r["Location_Code"] ?? 0),
    Location_Desc: String(r["Location_Desc"] ?? "").trim(),
    Country_Code: Number(r["Country_Code"] ?? 0),
    Country_Desc: String(r["Country_Desc"] ?? "").trim(),
    Cust_Image_URL: String(r["Cust_Image_URL"] ?? "").trim(),
    Pin_Code: String(r["Pin_Code"] ?? "").trim(),
    Business_Type: Number(r["Business_Type"] ?? 0),
    Business_Type_Desc: String(r["Business_Type_Desc"] ?? "").trim(),
    Website: String(r["Website"] ?? "").trim(),
    Language_Code: Number(r["Language_Code"] ?? 0),
    Language_Desc: String(r["Language_Desc"] ?? "").trim(),
    Pin_No: Number(r["Pin_No"] ?? 0),
    Geo_LAT: Number(r["Geo_LAT"] ?? 0),
    Geo_LON: Number(r["Geo_LON"] ?? 0),
    Whats_App_No: String(r["Whats_App_No"] ?? "").trim(),
    Cust_Address: String(r["Cust_Address"] ?? "").trim(),
    State_Code: Number(r["State_Code"] ?? 0),
    State_Desc: String(r["State_Desc"] ?? "").trim(),
    Cust_Level_Code: Number(r["Cust_Level_Code"] ?? 0),
    Cust_Level_Desc: String(r["Cust_Level_Desc"] ?? "").trim(),
    District_Code: Number(r["District_Code"] ?? 0),
    District_Desc: String(r["District_Desc"] ?? "").trim(),
    Create_Access: String(r["Create_Access"] ?? "Y"),
  };
}

export const kisanMobileLogin = createServerFn({ method: "POST" })
  .inputValidator(z.object({ mobileNo: z.string().trim().min(8).max(15), pinNo: z.string().trim().min(4).max(8) }))
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const res = await kisanRequest<Record<string, unknown>[]>("api/UserManagement/GetLogin", {
      query: { sMobileNo: data.mobileNo, sPinNo: data.pinNo },
    });
    const first = Array.isArray(res.Data) ? res.Data[0] : undefined;
    if (res.Status !== 200 || !first) {
      throw new Error(res.Message || "Invalid mobile number or PIN.");
    }
    return mapProfile(first);
  });

export const kisanSendOtp = createServerFn({ method: "POST" })
  .inputValidator(z.object({ mobileNo: z.string().trim().min(8).max(15) }))
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const res = await kisanRequest<Record<string, unknown>>("api/UserManagement/GetSendOtp", {
      query: { sMobileNo: data.mobileNo, OtpRequired: "Y" },
    });
    return { ok: res.Status === 200, message: res.Message ?? "OTP sent" };
  });

export const kisanSignUp = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      phoneNo: z.string().trim().min(8).max(15),
      emailID: z.string().trim().max(120).default(""),
      customerName: z.string().trim().min(2).max(100),
      lastName: z.string().trim().max(100).default(""),
      otpValue: z.number().int().min(0).default(0),
      pinNo: z.number().int().min(1000).max(999999),
    }),
  )
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const res = await kisanRequest<Record<string, unknown>>("api/UserManagement/PostSignUp", {
      method: "POST",
      body: { ...data, otpRequired: data.otpValue > 0 ? "Y" : "N" },
    });
    if (res.Status !== 200) throw new Error(res.Message || "Could not create account.");
    return { ok: true, message: res.Message ?? "Account created" };
  });

export const kisanUpdateProfile = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      Cust_UID: z.number().int().positive(),
      Mobile_No: z.string().trim().min(8).max(15),
      Cust_Name: z.string().trim().min(1).max(100),
      Cust_Last_Name: z.string().trim().max(100).default(""),
      Email_ID: z.string().trim().max(120).default(""),
      Gender: z.string().trim().max(20).default(""),
      Whats_App_No: z.string().trim().max(20).default(""),
      Cust_Address: z.string().trim().max(500).default(""),
      Pin_Code: z.string().trim().max(12).default(""),
      Country_Code: z.number().int().min(0).default(33),
      State_Code: z.number().int().min(0).default(0),
      District_Code: z.number().int().min(0).default(0),
      City_Code: z.number().int().min(0).default(0),
      Location_Code: z.number().int().min(0).default(0),
    }),
  )
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const now = new Date().toISOString().slice(0, 19).replace("T", " ");
    const res = await kisanRequest<Record<string, unknown>>("api/UserManagement/PostProfileUpdate", {
      method: "POST",
      body: {
        ...data,
        Profession_Code: 0,
        DOB: "1990-01-01",
        Business_Type: 0,
        Website: "",
        Language_Code: 0,
        Geo_LAT: 0,
        Geo_LON: 0,
        Cust_Image_URL: "",
        Create_Access: "Y",
        Ref_Mobile_No: "",
        Created_By: String(data.Cust_UID),
        Created_Date: now,
        Updated_By: String(data.Cust_UID),
        Updated_Date: now,
      },
    });
    if (res.Status !== 200) throw new Error(res.Message || "Could not update profile.");
    return { ok: true, message: res.Message ?? "Profile updated" };
  });

export const kisanCreatePost = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      custId: z.number().int().positive(),
      postType: z.enum(["B", "R"]),
      serviceId: z.number().int().positive(),
      subServiceId: z.number().int().positive(),
      callForPrice: z.boolean().default(false),
      unitPrice: z.number().min(0).default(0),
      availableDate: z.string().min(8).max(30),
      shortDesc: z.string().trim().min(3).max(500),
      farmLocation: z.string().trim().min(2).max(200),
      locationId: z.number().int().min(0).default(0),
      qtyAvailable: z.number().int().min(1).default(1),
    }),
  )
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const now = new Date().toISOString().slice(0, 19).replace("T", " ");
    const res = await kisanRequest<Record<string, unknown>>("api/Transactions/PostPostDetails", {
      method: "POST",
      body: {
        post_UID: 0,
        cust_UID: data.custId,
        post_Type: data.postType,
        service_UID: data.serviceId,
        sub_Service_UID: data.subServiceId,
        call_For_Price: data.callForPrice ? "Y" : "N",
        unit_Price: data.callForPrice ? 0 : data.unitPrice,
        available_Date: data.availableDate,
        short_Desc: data.shortDesc,
        post_Geo_LAT: 0,
        post_Geo_LON: 0,
        farm_Location: data.farmLocation,
        farm_Location_ID: data.locationId,
        quality_Type: 0,
        quality_Desc: "",
        qty_Type: 0,
        qty_Available: data.qtyAvailable,
        payment_Reference_No: "",
        draft_Status: "N",
        stage_No: 1,
        created_By: String(data.custId),
        created_Date: now,
        updated_By: String(data.custId),
        updated_Date: now,
      },
    });
    if (res.Status !== 200) throw new Error(res.Message || "Could not create post.");
    return { ok: true, id: Number(res.Data?.["ID"] ?? 0), message: res.Message ?? "Post submitted" };
  });

export const kisanToggleWishlist = createServerFn({ method: "POST" })
  .inputValidator(z.object({ customerId: z.number().int().positive(), postId: z.number().int().positive(), add: z.boolean() }))
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const now = new Date().toISOString().slice(0, 19).replace("T", " ");
    const endpoint = data.add ? "api/Transactions/PostWishlistDetails" : "api/Transactions/PostDeleteWishlistDetails";
    const res = await kisanRequest<Record<string, unknown>>(endpoint, {
      method: "POST",
      body: {
        customerId: data.customerId,
        postId: data.postId,
        createdBy: String(data.customerId),
        createdDateTime: now,
        updatedBy: String(data.customerId),
        updatedDateTime: now,
      },
    });
    return { ok: res.Status === 200, message: res.Message ?? "Updated" };
  });

export const kisanGetWishlist = createServerFn({ method: "GET" })
  .inputValidator(z.object({ customerId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const { kisanRequest, normalizeKisanImageUrl } = await import("./client.server");
    const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetWishlistDetails", {
      query: { lCustomerId: data.customerId, lMaximumRecordId: 0 },
    });
    const rows: KisanPostCard[] = (Array.isArray(res.Data) ? res.Data : []).map((r) => {
      const imgs = (Array.isArray(r["Image_Details"]) ? (r["Image_Details"] as Record<string, unknown>[]) : [])
        .map((i) => normalizeKisanImageUrl(i["Image_URL"]))
        .filter((u): u is string => Boolean(u));
      return {
        id: Number(r["Post_UID"] ?? 0),
        custId: Number(r["Cust_UID"] ?? 0),
        sellerName: String(r["Cust_Name"] ?? "Farmer").trim(),
        mobile: String(r["Mobile_No"] ?? "").trim(),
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
        qualityDesc: "",
        availableDate: String(r["Available_Date"] ?? "").slice(0, 10),
        wishlist: true,
        availabilityStatus: "Available",
        images: imgs,
        sellerLocation: "",
        sellerProfession: "",
        helpedFarmers: 0,
      };
    });
    return rows;
  });

export const kisanGetMyPosts = createServerFn({ method: "GET" })
  .inputValidator(z.object({ customerId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetMyPostsList", {
      query: { lCustomerId: data.customerId, sPostType: "", sIncludeAll: "Y", sPostStatus: "", sQueryFor: "" },
    });
    return (Array.isArray(res.Data) ? res.Data : []).map((r) => ({
      id: Number(r["Post_UID"] ?? 0),
      postType: String(r["Post_Type"] ?? "B"),
      serviceName: String(r["Service_Desc"] ?? "").trim(),
      subServiceName: String(r["Sub_Service_Desc"] ?? "").trim(),
      shortDesc: String(r["Short_Desc"] ?? "").trim(),
      unitPrice: Number(r["Unit_Price"] ?? 0),
      callForPrice: String(r["Call_For_Price"] ?? "N") === "Y",
      postStatus: String(r["Post_Status"] ?? "Active"),
      reviewStatus: String(r["Review_Status"] ?? "Pending"),
      viewsCount: Number(r["Views_Count"] ?? 0),
      wishlistCount: Number(r["Wishlist_Count"] ?? 0),
      locationName: String(r["Location_Name"] ?? r["Farm_Location"] ?? "").trim(),
    }));
  });

export const kisanGetChatSummary = createServerFn({ method: "GET" })
  .inputValidator(z.object({ customerId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetChatSummaryDetails", {
      query: { lCustomerId: data.customerId, sSummaryFor: "All" },
    });
    const threads: KisanChatThread[] = (Array.isArray(res.Data) ? res.Data : []).map((r) => ({
      threadId: Number(r["Thread_UID"] ?? 0),
      postId: Number(r["Post_UID"] ?? 0),
      postType: String(r["Post_Type"] ?? "B"),
      custId: Number(r["Cust_UID"] ?? 0),
      custName: String(r["Cust_Name"] ?? "User").trim(),
      lastMessage: String(r["Chat_Desc"] ?? "").trim(),
      count: Number(r["Records_Count"] ?? 0),
      createdDate: String(r["Created_Date"] ?? ""),
    }));
    return threads;
  });

export const kisanGetChatMessages = createServerFn({ method: "GET" })
  .inputValidator(z.object({ customerId: z.number().int().positive(), threadId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetChatDetails", {
      query: { lCustomerId: data.customerId, lThreadId: data.threadId, lMaximumRecordId: 0 },
    });
    const msgs: KisanChatMessage[] = (Array.isArray(res.Data) ? res.Data : []).map((r) => ({
      id: Number(r["Rec_ID"] ?? 0),
      threadId: Number(r["Thread_UID"] ?? 0),
      postId: Number(r["Post_UID"] ?? 0),
      text: String(r["Chat_Desc"] ?? "").trim(),
      buyerId: Number(r["Buyer_UID"] ?? 0),
      buyerName: String(r["Buyer_Name"] ?? "").trim(),
      sellerId: Number(r["Seller_UID"] ?? 0),
      sellerName: String(r["Seller_Name"] ?? "").trim(),
      createdBy: String(r["Created_By"] ?? ""),
      createdDate: String(r["Created_Date"] ?? ""),
    }));
    return msgs;
  });

export const kisanSendChatMessage = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      postId: z.number().int().positive(),
      threadId: z.number().int().min(0).default(0),
      buyerId: z.number().int().positive(),
      sellerId: z.number().int().positive(),
      message: z.string().trim().min(1).max(1000),
    }),
  )
  .handler(async ({ data }) => {
    const { kisanRequest } = await import("./client.server");
    const now = new Date().toISOString().slice(0, 19).replace("T", " ");
    const res = await kisanRequest<Record<string, unknown>>("api/Transactions/PostChatDetails", {
      method: "POST",
      body: {
        PostId: data.postId,
        ThreadId: data.threadId,
        BuyerId: data.buyerId,
        SellerId: data.sellerId,
        ChatMessage: data.message,
        PostType: "Text",
        MainMessageId: 0,
        CreatedBy: String(data.buyerId),
        CreatedDateTime: now,
        UpdatedBy: String(data.buyerId),
        UpdatedDateTime: now,
      },
    });
    if (res.Status !== 200) throw new Error(res.Message || "Could not send message.");
    return { ok: true, id: Number(res.Data?.["ID"] ?? 0) };
  });