export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;
export type JsonObject = { [key: string]: JsonValue };
export type JsonArray = JsonValue[];

export interface KisanMasterItem {
  code: number;
  name: string;
  parentCode: number | null;
  image: string | null;
  postType: string | null;
}

export interface KisanTopCategory {
  Post_Type: string;
  Service_UID: number;
  Service_Desc: string;
  Image_path: string;
  Posts_Count: number;
}

export interface KisanUserProfile {
  Cust_UID: number;
  Profession_Code: number;
  Profession_Desc: string;
  Mobile_No: string;
  Cust_Name: string;
  Cust_Last_Name: string;
  Email_ID: string;
  Gender: string;
  DOB: string;
  City_Code: number;
  City_Desc: string;
  Location_Code: number;
  Location_Desc: string;
  Country_Code: number;
  Country_Desc: string;
  Cust_Image_URL: string;
  Pin_Code: string;
  Business_Type: number;
  Business_Type_Desc: string;
  Website: string;
  Language_Code: number;
  Language_Desc: string;
  Pin_No: number;
  Geo_LAT: number;
  Geo_LON: number;
  Whats_App_No: string;
  Cust_Address: string;
  State_Code: number;
  State_Desc: string;
  Cust_Level_Code: number;
  Cust_Level_Desc: string;
  District_Code: number;
  District_Desc: string;
  Create_Access: string;
}

export interface KisanPostSummary {
  Post_UID: number;
  Cust_UID: number;
  Cust_Name: string;
  Mobile_No: string;
  Whats_App_No: string;
  Post_Type: string;
  Service_UID: number;
  Service_Desc: string;
  Sub_Service_UID: number;
  Sub_Service_Desc: string;
  City_Code: number;
  City_Name: string;
  Location_Code: number;
  Location_Name: string;
  Call_For_Price: string;
  Unit_Price: number;
  Available_Date: string;
  Short_Desc: string;
  Farm_Location: string;
  Quality_Type_Desc: string;
  Qty_Type_Desc: string;
  Quality_Desc: string;
  Qty_Available: number;
  Wishlist_Status: string;
  Image_URL?: string;
  Image_Details?: { Rec_ID: number; Local_Rec_ID: number; Media_Type: string; Image_URL: string }[];
}

export interface KisanPostCard {
  id: number;
  custId: number;
  sellerName: string;
  mobile: string;
  whatsapp: string;
  postType: "B" | "R";
  serviceId: number;
  serviceName: string;
  subServiceId: number;
  subServiceName: string;
  cityName: string;
  locationName: string;
  farmLocation: string;
  callForPrice: boolean;
  unitPrice: number;
  qtyType: string;
  qtyAvailable: number;
  shortDesc: string;
  qualityDesc: string;
  availableDate: string;
  wishlist: boolean;
  availabilityStatus: string;
  images: string[];
  sellerLocation: string;
  sellerProfession: string;
  helpedFarmers: number;
}

export interface KisanMandiItem {
  id: number;
  marketName: string;
  date: string;
  districtName: string;
  stateName: string;
  mapUrl: string;
  imageUrl: string | null;
}

export interface KisanFarmItem {
  id: number;
  name: string;
  details: string;
  area: number;
  location: string;
}

export interface KisanExpenseSummary {
  income: number;
  expense: number;
  balance: number;
  balanceType: string;
  incomeItems: { code: number; label: string; amount: number }[];
  expenseItems: { code: number; label: string; amount: number }[];
}

export interface KisanChatThread {
  threadId: number;
  postId: number;
  postType: string;
  custId: number;
  custName: string;
  lastMessage: string;
  count: number;
  createdDate: string;
}

export interface KisanChatMessage {
  id: number;
  threadId: number;
  postId: number;
  text: string;
  buyerId: number;
  buyerName: string;
  sellerId: number;
  sellerName: string;
  createdBy: string;
  createdDate: string;
}

export interface KisanTempleItem {
  id: number;
  name: string;
  location: string;
  districtName: string;
  stateName: string;
  imageUrl: string | null;
}