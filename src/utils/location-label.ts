export interface LocationLabelSource {
  area?: string | null;
  locationLabel?: string | null;
  locationLabelEn?: string | null;
}

const englishLocationNames: Record<string, string> = {
  "টাঙ্গাইল": "Tangail", "মধুপুর": "Madhupur", "মধুপুর পৌরসভা": "Madhupur Municipality",
  "গোলাবাড়ী": "Golabari", "মির্জাবাড়ী": "Mirzabari", "আলোকদিয়া": "Alokdia",
  "আউশনারা": "Ausnara", "অরণখোলা": "Arankhola", "শোলাকুড়ী": "Sholakuri",
  "কুড়াগাছা": "Kuragachha", "কুড়ালিয়া": "Kuralia", "মহিষমারা": "Mahishmara",
  "ফুলবাগচালা": "Fulbagchala", "বেরীবাইদ": "Beribaid", "নাগবাড়ী": "Nagbari",
  "গোসাইবাড়ী": "Gosaibari", "মালাউড়ি": "Malauri", "জটাবাড়ী": "Jatabari",
  "দুর্গাপুর": "Durgapur", "পোদ্দারবাড়ী": "Poddarbari", "টেকী": "Teki",
  "বিপ্রবাড়ী": "Biprabari", "কাইতকাই": "Kaitkai", "গোপিনাথপুর": "Gopinathpur",
  "টুনিয়াবাড়ী": "Tuniabari", "দামপাড়া": "Dampara", "পান্ডুরা": "Pandura",
  "বোয়ালী": "Boali", "আকাশী": "Akashi", "টেংরী": "Tengri", "নরকোনা": "Narkona",
  "আশুরা": "Ashura", "গোপদ": "Gopod", "অলিপুর": "Olipur",
};

export function locationName(name: string, en: boolean) {
  return en ? (englishLocationNames[name] ?? name) : name;
}

export function locationLabel(source: LocationLabelSource, en: boolean) {
  return (
    (en && (source.locationLabelEn || source.locationLabel?.split(", ").map((part) => locationName(part, true)).join(", "))) ||
    source.locationLabel ||
    source.area ||
    ""
  );
}
