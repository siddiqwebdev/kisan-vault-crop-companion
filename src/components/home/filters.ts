// Sample filter data (no backend yet). Replace with real data later.
export const categoryTree: Record<string, string[]> = {
  Equipment: ["Tractors", "Harvesters", "JCB / Excavators", "Sprayers", "Rotavators", "Trolleys"],
  Land: ["Agricultural land", "Land on lease", "Orchard", "Plot"],
  Crops: ["Wheat", "Paddy / Rice", "Cotton", "Pulses", "Vegetables", "Fruits"],
  Property: ["Farmhouse", "Warehouse", "Cold storage", "Poultry shed"],
  Services: ["Ploughing", "Spraying", "Borewell", "Harvesting", "Transport"],
  Livestock: ["Cows", "Buffaloes", "Goats", "Poultry"],
};

// Country > State > District > Nearest town > Villages
export const locationTree: Record<string, Record<string, Record<string, Record<string, string[]>>>> = {
  India: {
    Telangana: {
      Warangal: { Hanamkonda: ["Dharmasagar", "Elkathurthy", "Velair"], Narsampet: ["Duggondi", "Khanapur", "Nallabelly"] },
      "Ranga Reddy": { Shamshabad: ["Kothur", "Nandigama", "Mamidipalli"], Chevella: ["Moinabad", "Shankarpalli", "Nawabpet"] },
    },
    "Andhra Pradesh": {
      Guntur: { Tenali: ["Kollipara", "Duggirala", "Kollur"], Narasaraopet: ["Rompicherla", "Nekarikallu"] },
      Krishna: { Machilipatnam: ["Pedana", "Gudur"], Gudivada: ["Nandivada", "Pamarru"] },
    },
    Punjab: {
      Ludhiana: { Khanna: ["Samrala", "Doraha", "Payal"], Jagraon: ["Sidhwan Bet", "Mullanpur"] },
      Amritsar: { Ajnala: ["Ramdas", "Chamiari"], "Baba Bakala": ["Rayya", "Jandiala"] },
    },
    Maharashtra: {
      Nashik: { Niphad: ["Pimpalgaon", "Ozar", "Lasalgaon"], Dindori: ["Vani", "Mohadi"] },
      Pune: { Baramati: ["Malegaon", "Supe"], Junnar: ["Narayangaon", "Otur"] },
    },
    "Madhya Pradesh": {
      Sehore: { Ashta: ["Jawar", "Kothri"], Budhni: ["Shahganj", "Rehti"] },
    },
    Haryana: {
      Karnal: { Assandh: ["Salwan", "Jalmana"], Nilokheri: ["Taraori", "Nissing"] },
    },
  },
};
