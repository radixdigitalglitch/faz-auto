/* Faz Auto: dealer details and inventory. This is the one file to edit.
   Leave a value as null (or "") when you don't have it yet: the site hides or softens that field.
   price and miles are plain numbers (price: 15995, miles: 84210).
   photos = how many pictures sit in img/<dir>/ (1.jpg, 2.jpg ... plus the "m" and "t" sizes).
   titleStatus = "Clean" or "Rebuilt": shown on the card, the car page and the order. Always fill it in for a rebuilt title.
   realPhotos = true when the pictures are the original photos: leaves off the note about AI-edited photos.
   photoNote = one line added to that AI note, such as which photos show wear.
   cash = true when the price is a cash price: the page then leaves out the monthly payment example.
   range = electric range, for electric cars. */
window.FAZ = {
  dealer: {
    name: "Faz Auto",
    phone: "",        // "(813) 555-0100" turns on the Call or text buttons
    email: "",
    address: "",      // street, city, state
    hours: "",        // "Mon to Sat, 9 AM to 6 PM"
    leadEndpoint: ""  // URL that receives forms and order requests as JSON (POST). Empty = preview only, nothing is sent.
  },
  /* The home page slideshow: the cars that lead the page, in this order, and which of their photos to show.
     Pick wide outside shots of the whole car, and take a car off this list when it sells. */
  spotlight: [
    { id: "camaro", photo: 1 },
    { id: "armada", photo: 1 },
    { id: "glc300", photo: 1 },
    { id: "bmw335i", photo: 1 },
    { id: "tiguan", photo: 1 },
    { id: "titan", photo: 2 }
  ],
  cars: [
    {
      id: "hrv", dir: "hrv", photos: 7,
      year: 2026, make: "Honda", model: "HR-V", trim: "Sport", body: "SUV",
      vin: null, price: 20000, cash: true, miles: 250, titleStatus: "Rebuilt",
      color: "Blue", interior: "Black cloth", engine: "2.0L 4-cylinder", hp: 158,
      trans: "Automatic (CVT)", drive: null, fuel: "Gasoline", seats: 5,
      built: null, tags: ["Automatic", "158 hp"],
      blurb: "A 2026 HR-V Sport with only 250 miles on it. Bright blue over black cloth, with gloss black wheels and a 9-inch touchscreen. It has a rebuilt title, which is why it costs less than a new one.",
      highlights: ["158-hp 2.0L engine", "9-inch touchscreen", "Wireless Apple CarPlay and Android Auto", "18-inch gloss black wheels", "Remote start", "Digital instrument display", "Black cloth seats", "Rear wiper"]
    },
    {
      id: "model3", dir: "tesla", photos: 9,
      year: 2019, make: "Tesla", model: "Model 3", trim: "Long Range", body: "Sedan",
      vin: null, price: 12000, miles: 85000, titleStatus: "Rebuilt",
      color: "Gray", interior: "Black", engine: "Electric", hp: null, range: "310 miles (EPA rating when new)",
      trans: "Single-speed automatic", drive: null, fuel: "Electric", seats: 5,
      built: null, tags: ["Electric", "Long Range"],
      blurb: "A Long Range Model 3, rated by the EPA at 310 miles on a charge when new. Gray over black with a glass roof, wood trim, black wheels and storage under the hood as well as in the trunk. It has a rebuilt title.",
      highlights: ["All electric", "Long Range battery", "Large center touchscreen with navigation", "Glass roof", "Front trunk", "Wood dash trim", "Black alloy wheels"]
    },
    {
      id: "is250", photoNote: "Photo 2 shows wear on the front lip.", dir: "lexus", photos: 7,
      year: 2014, make: "Lexus", model: "IS 250", trim: "F Sport", body: "Sedan",
      vin: null, price: 13500, miles: 104538, titleStatus: "Clean",
      color: "Black", interior: "Light gray", engine: "2.5L V6", hp: 204,
      trans: "6-speed automatic with paddle shifters", drive: null, fuel: "Gasoline", seats: 5,
      built: null, tags: ["V6", "Automatic", "204 hp"],
      blurb: "An IS 250 with the F Sport package and a clean title. Black over light gray, with the 204-hp V6, paddle shifters and F Sport wheels.",
      highlights: ["Clean title", "204-hp 2.5L V6", "F Sport package", "Paddle shifters", "18-inch F Sport wheels", "Bluetooth audio", "Dual-zone climate control", "Power front seats", "Rear spoiler"]
    },
    {
      id: "tacoma", photoNote: "Photos 2 and 3 show the front bumper and the missing grille badge.", dir: "tacoma", photos: 6,
      year: 2020, make: "Toyota", model: "Tacoma", trim: "SR Access Cab", body: "Truck",
      vin: null, price: 15000, cash: true, miles: 95000, titleStatus: "Clean",
      color: "White", interior: "Gray cloth", engine: "2.7L 4-cylinder", hp: 159,
      trans: "6-speed automatic", drive: "Rear-wheel drive", fuel: "Gasoline", seats: 4,
      built: null, tags: ["RWD", "Topper and rack"],
      blurb: "A work-ready Tacoma with a clean title. It already has a hard bed topper with side doors and a ladder rack, over the 6-foot bed. White with a black front end and all-terrain tires.",
      highlights: ["Clean title", "159-hp 2.7L 4-cylinder", "6-speed automatic", "Bed topper with side doors", "Ladder rack", "6-foot bed", "All-terrain tires", "Touchscreen with Apple CarPlay and Android Auto", "Fog lights"]
    },
    {
      id: "civic", photoNote: "Photos 1 to 4 show cloudy headlights, a scuffed front lip and loose trim under the rear bumper.", dir: "civic", photos: 8,
      year: 2013, make: "Honda", model: "Civic", trim: "LX", body: "Sedan",
      vin: null, price: 5999, miles: 117000, titleStatus: "Rebuilt",
      color: "Gray", interior: "Beige cloth", engine: "1.8L 4-cylinder", hp: 140,
      trans: "5-speed automatic", drive: "Front-wheel drive", fuel: "Gasoline", seats: 5,
      built: null, tags: ["Automatic", "FWD", "140 hp"],
      blurb: "The lowest-priced car we have listed: a Civic LX sedan with the 140-hp 1.8L engine and an automatic. Gray over beige cloth. It has a rebuilt title.",
      highlights: ["140-hp 1.8L engine", "5-speed automatic", "Bluetooth phone and audio", "USB audio input", "Cruise control", "Rearview camera", "Audio controls on the steering wheel"]
    },
    {
      id: "glc300", dir: "glc", photos: 6,
      year: 2017, make: "Mercedes-Benz", model: "GLC 300", trim: "4MATIC", body: "SUV",
      vin: "WDC0G4KB9HF128287", price: null, miles: null,
      color: "Red", interior: "Black", engine: "2.0L turbo 4-cylinder", hp: 241,
      trans: "9-speed automatic", drive: "All-wheel drive (4MATIC)", fuel: "Gasoline", seats: 5,
      built: "Bremen, Germany", tags: ["AWD", "Automatic", "241 hp"],
      blurb: "An all-wheel-drive Mercedes SUV with the 241-hp turbo four and a 9-speed automatic. Red over black with wood trim, a panoramic roof and a tow hitch already fitted.",
      highlights: ["4MATIC all-wheel drive", "241-hp 2.0L turbo engine", "9-speed automatic", "Panoramic roof", "Wood interior trim", "Roof rails", "Tow hitch receiver", "Alloy wheels"]
    },
    {
      id: "armada", dir: "armada", photos: 19,
      year: null, make: "Nissan", model: "Armada", trim: "5.6L V8", body: "SUV",
      vin: null, price: null, miles: null,
      color: "Brown", interior: "Black leather", engine: "5.6L V8", hp: 390,
      trans: "7-speed automatic", drive: null, fuel: "Gasoline", seats: 8,
      built: null, tags: ["V8", "3 rows", "8 seats"],
      blurb: "A three-row Armada with the 390-hp 5.6L V8 and 7-speed automatic. Brown over black leather with navigation, a moonroof, running boards, a tow hitch and seats for eight.",
      highlights: ["390-hp 5.6L V8", "7-speed automatic", "Three rows, seats eight", "Leather seats", "Navigation screen", "Moonroof", "Rear climate controls", "Running boards", "Roof rails", "Tow hitch receiver", "Goodyear Wrangler tires"]
    },
    {
      id: "camaro", photoNote: "Photos 2 and 3 show front bumper scuffs and loose trim.", dir: "camaro", photos: 6,
      year: null, make: "Chevrolet", model: "Camaro", trim: "Coupe", body: "Coupe",
      vin: null, price: null, miles: null,
      color: "Gray", interior: "Black cloth", engine: null, hp: null,
      trans: "Automatic with paddle shifters", drive: "Rear-wheel drive", fuel: "Gasoline", seats: 4,
      built: null, tags: ["RWD", "Automatic", "Paddle shifters"],
      blurb: "A sixth-generation Camaro coupe in gray on black wheels. Automatic with paddle shifters, a touchscreen with Bluetooth audio and cloth sport seats.",
      highlights: ["Rear-wheel drive", "Automatic with paddle shifters", "Touchscreen with Bluetooth audio", "Steering wheel audio and cruise controls", "Black alloy wheels", "Dual exhaust"]
    },
    {
      id: "bmw335i", dir: "bmw", photos: 3,
      year: 2009, make: "BMW", model: "335i", trim: "Convertible", body: "Convertible",
      vin: "WBAWL73539P180691", price: null, miles: null,
      color: "Gray", interior: "Gray leather", engine: "3.0L twin-turbo inline-6", hp: 300,
      trans: null, drive: "Rear-wheel drive", fuel: "Gasoline", seats: 4,
      built: "Regensburg, Germany", tags: ["RWD", "Hardtop convertible", "300 hp"],
      blurb: "Twin-turbo straight-six, rear-wheel drive and a power folding hardtop: a coupe when it rains, a convertible when it doesn't. Gray over gray leather.",
      highlights: ["300-hp twin-turbo inline-6", "Rear-wheel drive", "Power folding hardtop", "Leather seats", "Seats four", "Multi-spoke alloy wheels"]
    },
    {
      id: "tiguan", dir: "tiguan", photos: 3,
      year: 2016, make: "Volkswagen", model: "Tiguan", trim: "SE", body: "SUV",
      vin: "WVGAV7AX4GW549990", price: null, miles: null,
      color: "White", interior: null, engine: "2.0L turbo 4-cylinder", hp: 200,
      trans: "6-speed automatic", drive: "Front-wheel drive", fuel: "Gasoline", seats: 5,
      built: "Wolfsburg, Germany", tags: ["FWD", "Automatic", "200 hp"],
      blurb: "A German-built compact SUV with VW's 200-hp 2.0 turbo and a 6-speed automatic. White with roof rails, fog lights and alloy wheels.",
      highlights: ["200-hp 2.0L turbo engine", "6-speed automatic", "Roof rails", "Fog lights", "Alloy wheels", "Tinted rear glass"]
    },
    {
      id: "titan", dir: "titan", photos: 3,
      year: 2012, make: "Nissan", model: "Titan", trim: "SV Crew Cab", body: "Truck",
      vin: "1N6AA0EJ4CN318422", price: null, miles: null,
      color: "Silver", interior: null, engine: "5.6L V8", hp: 317,
      trans: "5-speed automatic", drive: "Four-wheel drive", fuel: "Gasoline", seats: null,
      built: "Canton, Mississippi", tags: ["4WD", "Crew cab", "5.6L V8"],
      blurb: "A crew cab Titan with the 317-hp 5.6L V8 and four-wheel drive. Silver with alloy wheels and four full doors.",
      highlights: ["317-hp 5.6L V8", "Four-wheel drive", "Crew cab with four full doors", "5-speed automatic", "Alloy wheels", "Rear step bumper"]
    },
    {
      id: "focus", dir: "focus", photos: 3,
      year: 2016, make: "Ford", model: "Focus", trim: "SE Hatchback", body: "Hatchback",
      vin: "1FADP3K23GL252224", price: null, miles: null,
      color: "Black", interior: null, engine: "2.0L 4-cylinder", hp: 160,
      trans: null, drive: "Front-wheel drive", fuel: "Flex fuel (gasoline or E85)", seats: 5,
      built: "Wayne, Michigan", tags: ["FWD", "Flex fuel", "160 hp"],
      blurb: "A practical five-door hatchback with the 160-hp 2.0L flex-fuel engine. Black with alloy wheels and a rear wiper.",
      highlights: ["160-hp 2.0L engine", "Flex fuel: runs on gasoline or E85", "Five-door hatchback", "Alloy wheels", "Rear wiper"]
    },
    {
      id: "terrain", dir: "terrain", photos: 3,
      year: 2016, make: "GMC", model: "Terrain", trim: "SLE-1", body: "SUV",
      vin: "2GKFLSEK9G6311570", price: null, miles: null,
      color: null, interior: null, engine: "2.4L 4-cylinder", hp: 182,
      trans: "6-speed automatic", drive: "All-wheel drive", fuel: "Gasoline (E85 capable)", seats: 5,
      built: "Ingersoll, Ontario", tags: ["AWD", "Automatic", "182 hp"],
      blurb: "An all-wheel-drive compact SUV with the 2.4L four-cylinder and a 6-speed automatic.",
      highlights: ["All-wheel drive", "182-hp 2.4L engine", "6-speed automatic", "Seats five"]
    }
  ]
};
