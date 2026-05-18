export const serviceAreas = {
  Lagos: [
    { name: "Ikeja", lat: 6.6018, lng: 3.3515 },
    { name: "Lekki", lat: 6.4474, lng: 3.4723 },
    { name: "Eti-Osa", lat: 6.4599, lng: 3.5327 },
    { name: "Victoria Island", lat: 6.4281, lng: 3.4219 },
    { name: "Surulere", lat: 6.5014, lng: 3.3580 },
    { name: "Alimosho", lat: 6.6092, lng: 3.2958 },
    { name: "Yaba", lat: 6.5158, lng: 3.3899 },
    { name: "Ajah", lat: 6.4698, lng: 3.5852 }
  ],
  Abuja: [
    { name: "Municipal", lat: 9.0765, lng: 7.3986 },
    { name: "Gwagwalada", lat: 8.9392, lng: 7.0810 },
    { name: "Kuje", lat: 8.8795, lng: 7.2276 },
    { name: "Bwari", lat: 9.2799, lng: 7.3800 },
    { name: "Kwali", lat: 8.8704, lng: 6.9996 }
  ],
  Rivers: [
    { name: "Port Harcourt", lat: 4.8156, lng: 7.0498 },
    { name: "Obio-Akpor", lat: 4.8670, lng: 6.9746 },
    { name: "Bonny", lat: 4.4516, lng: 7.1707 },
    { name: "Eleme", lat: 4.7931, lng: 7.1164 }
  ],
  Edo: [
    { name: "Oredo", lat: 6.3350, lng: 5.6037 },
    { name: "Egor", lat: 6.3568, lng: 5.5684 },
    { name: "Ikpoba-Okha", lat: 6.3059, lng: 5.6960 },
    { name: "Uhunmwonde", lat: 6.3455, lng: 5.8876 },
    { name: "Esan West", lat: 6.7430, lng: 6.1361 },
    { name: "Auchi", lat: 7.0676, lng: 6.2636 }
  ],
  Delta: [
    { name: "Warri South", lat: 5.5174, lng: 5.7501 },
    { name: "Uvwie", lat: 5.5560, lng: 5.7842 },
    { name: "Udu", lat: 5.4539, lng: 5.7726 },
    { name: "Sapele", lat: 5.8941, lng: 5.6767 },
    { name: "Oshimili South", lat: 6.2006, lng: 6.7333 },
    { name: "Ughelli North", lat: 5.5002, lng: 6.0040 }
  ],
  Oyo: [
    { name: "Ibadan North", lat: 7.4306, lng: 3.9003 },
    { name: "Ibadan South-West", lat: 7.3775, lng: 3.8576 },
    { name: "Akinyele", lat: 7.5304, lng: 3.9111 },
    { name: "Ogbomosho", lat: 8.1227, lng: 4.2436 },
    { name: "Iseyin", lat: 7.9702, lng: 3.5966 }
  ],
  Kano: [
    { name: "Nassarawa", lat: 11.9990, lng: 8.5919 },
    { name: "Fagge", lat: 12.0085, lng: 8.5292 },
    { name: "Tarauni", lat: 11.9768, lng: 8.5479 },
    { name: "Gwale", lat: 11.9968, lng: 8.5006 },
    { name: "Kumbotso", lat: 11.8927, lng: 8.5022 }
  ],
  Enugu: [
    { name: "Enugu North", lat: 6.4584, lng: 7.5464 },
    { name: "Enugu South", lat: 6.4136, lng: 7.4988 },
    { name: "Nsukka", lat: 6.8561, lng: 7.3927 },
    { name: "Udi", lat: 6.3159, lng: 7.4240 },
    { name: "Nkanu West", lat: 6.3498, lng: 7.5684 }
  ],
  Kaduna: [
    { name: "Kaduna North", lat: 10.5436, lng: 7.4497 },
    { name: "Kaduna South", lat: 10.4843, lng: 7.4160 },
    { name: "Zaria", lat: 11.0855, lng: 7.7199 },
    { name: "Chikun", lat: 10.4421, lng: 7.3644 },
    { name: "Igabi", lat: 10.8060, lng: 7.7144 }
  ],
  Ogun: [
    { name: "Abeokuta South", lat: 7.1475, lng: 3.3619 },
    { name: "Ado-Odo/Ota", lat: 6.6927, lng: 3.2366 },
    { name: "Ijebu Ode", lat: 6.8194, lng: 3.9173 },
    { name: "Sagamu", lat: 6.8485, lng: 3.6463 },
    { name: "Ifo", lat: 6.8149, lng: 3.1952 }
  ],
  Anambra: [
    { name: "Awka South", lat: 6.2105, lng: 7.0723 },
    { name: "Onitsha North", lat: 6.1667, lng: 6.7833 },
    { name: "Nnewi North", lat: 6.0196, lng: 6.9173 },
    { name: "Idemili North", lat: 6.1411, lng: 6.8560 }
  ]
};

export const nigerianStates = Object.fromEntries(
  Object.entries(serviceAreas).map(([state, areas]) => [state, areas.map((area) => area.name)])
);

export const stateOptions = Object.keys(nigerianStates);

export function findNearestServiceArea(lat, lng) {
  let nearest = null;

  for (const [state, areas] of Object.entries(serviceAreas)) {
    for (const area of areas) {
      const distance = Math.hypot(lat - area.lat, lng - area.lng);
      if (!nearest || distance < nearest.distance) {
        nearest = { state, lga: area.name, lat: area.lat, lng: area.lng, distance };
      }
    }
  }

  return nearest;
}
