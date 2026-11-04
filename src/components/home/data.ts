import tractor from "@/assets/tractor.jpg";
import farmhouse from "@/assets/farmhouse.jpg";
import wheat from "@/assets/wheat.jpg";
import harvester from "@/assets/harvester.jpg";
import land from "@/assets/land.jpg";

export type Listing = {
  id: number;
  title: string;
  category: "Equipment" | "Property" | "Land" | "Crops";
  mode: "Buy" | "Rent";
  price: number;
  unit: string;
  location: string;
  posted: string;
  detail: string;
  image: string;
  badge?: "Verified" | "New";
};

export const listings: Listing[] = [
  { id: 1, title: "Mahindra 575 DI Tractor", category: "Equipment", mode: "Rent", price: 2800, unit: "/ day", location: "Warangal, Telangana", posted: "2h ago", detail: "45 HP · 2021", image: tractor, badge: "Verified" },
  { id: 2, title: "Farmhouse with 2 acres", category: "Property", mode: "Buy", price: 3850000, unit: "", location: "Shamshabad, Hyderabad", posted: "5h ago", detail: "3 BHK · Borewell", image: farmhouse, badge: "New" },
  { id: 3, title: "John Deere Harvester", category: "Equipment", mode: "Rent", price: 3500, unit: "/ hour", location: "Ludhiana, Punjab", posted: "1d ago", detail: "W70 · Operator incl.", image: harvester, badge: "Verified" },
  { id: 4, title: "Premium Sharbati Wheat", category: "Crops", mode: "Buy", price: 2650, unit: "/ quintal", location: "Sehore, MP", posted: "3h ago", detail: "50 quintals · Grade A", image: wheat },
  { id: 5, title: "Fertile agri land, 5 acres", category: "Land", mode: "Buy", price: 9600000, unit: "", location: "Nashik, Maharashtra", posted: "2d ago", detail: "Canal water · Clear title", image: land, badge: "Verified" },
  { id: 6, title: "Swaraj 744 FE Tractor", category: "Equipment", mode: "Buy", price: 520000, unit: "", location: "Karnal, Haryana", posted: "6h ago", detail: "48 HP · 2019", image: tractor },
  { id: 7, title: "Organic Wheat, bulk lot", category: "Crops", mode: "Buy", price: 3100, unit: "/ quintal", location: "Kota, Rajasthan", posted: "8h ago", detail: "120 quintals", image: wheat, badge: "New" },
  { id: 8, title: "Land on lease, 3 acres", category: "Land", mode: "Rent", price: 18000, unit: "/ year", location: "Guntur, AP", posted: "1d ago", detail: "Red soil · Road access", image: land },
];

export const testimonials = [
  { name: "Ramesh Yadav", place: "Sehore, MP", crop: "Wheat farmer", initials: "RY", quote: "I sold my entire wheat harvest in two days at a better price than the mandi. No middlemen, just direct buyers." },
  { name: "Lakshmi Reddy", place: "Warangal, Telangana", crop: "Cotton & paddy", initials: "LR", quote: "Renting a tractor used to take a week of phone calls. With KisanVault I booked one nearby in ten minutes." },
  { name: "Gurpreet Singh", place: "Ludhiana, Punjab", crop: "Equipment owner", initials: "GS", quote: "My harvester now earns all season. Verified farmers contact me directly and payments are always on time." },
  { name: "Sunita Patil", place: "Nashik, Maharashtra", crop: "Grape grower", initials: "SP", quote: "Found expert spraying services and fair land lease options in one place. It feels made for farmers like us." },
];

export const formatINR = (n: number) =>
  "₹" + n.toLocaleString("en-IN");
