/* Faz Auto: dealer details and inventory. This is the one file to edit.
   Leave a value as null (or "") when you don't have it yet: the site hides or softens that field.
   price and miles are plain numbers (price: 15995, miles: 84210).
   photos = how many pictures sit in img/<dir>/ (1.jpg, 2.jpg ... plus the "m" and "t" sizes). */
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
      id: "glc300", dir: "glc", photos: 5,
      year: 2017, make: "Mercedes-Benz", model: "GLC 300", trim: "4MATIC", body: "SUV",
      vin: "WDC0G4KB9HF128287", price: null, miles: null,
      color: "Red", interior: "Black", engine: "2.0L turbo 4-cylinder", hp: 241,
      trans: "9-speed automatic", drive: "All-wheel drive (4MATIC)", fuel: "Gasoline", seats: 5,
      built: "Bremen, Germany", tags: ["AWD", "Automatic", "241 hp"],
      blurb: "An all-wheel-drive Mercedes SUV with the 241-hp turbo four and a 9-speed automatic. Red over black with wood trim, a panoramic roof and a tow hitch already fitted.",
      highlights: ["4MATIC all-wheel drive", "241-hp 2.0L turbo engine", "9-speed automatic", "Panoramic roof", "Wood interior trim", "Roof rails", "Tow hitch receiver", "Alloy wheels"]
    },
    {
      id: "armada", dir: "armada", photos: 16,
      year: null, make: "Nissan", model: "Armada", trim: "5.6L V8", body: "SUV",
      vin: null, price: null, miles: null,
      color: "Brown", interior: "Black leather", engine: "5.6L V8", hp: 390,
      trans: "7-speed automatic", drive: null, fuel: "Gasoline", seats: 8,
      built: null, tags: ["V8", "3 rows", "8 seats"],
      blurb: "A three-row Armada with the 390-hp 5.6L V8 and 7-speed automatic. Brown over black leather with navigation, a moonroof, running boards, a tow hitch and seats for eight.",
      highlights: ["390-hp 5.6L V8", "7-speed automatic", "Three rows, seats eight", "Leather seats", "Navigation screen", "Moonroof", "Rear climate controls", "Running boards", "Roof rails", "Tow hitch receiver", "Goodyear Wrangler tires"]
    },
    {
      id: "camaro", dir: "camaro", photos: 6,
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
      id: "terrain", dir: "terrain", photos: 0,
      year: 2016, make: "GMC", model: "Terrain", trim: "SLE-1", body: "SUV",
      vin: "2GKFLSEK9G6311570", price: null, miles: null,
      color: null, interior: null, engine: "2.4L 4-cylinder", hp: 182,
      trans: "6-speed automatic", drive: "All-wheel drive", fuel: "Gasoline (E85 capable)", seats: 5,
      built: "Ingersoll, Ontario", tags: ["AWD", "Automatic", "182 hp"],
      blurb: "An all-wheel-drive compact SUV with the 2.4L four-cylinder and a 6-speed automatic. Photos are on the way: ask and we'll send them as soon as they're ready.",
      highlights: ["All-wheel drive", "182-hp 2.4L engine", "6-speed automatic", "Seats five"]
    }
  ]
};
