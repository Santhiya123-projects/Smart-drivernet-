const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export const GENERATED_IMAGES = {
  heroActingDriver: asset('src/assets/images/hero_acting_driver_1798110087687.jpg'),
  serviceCorporate: asset('src/assets/images/service_corporate_chauffeur_1798110089445.jpg'),
  serviceOutstation: asset('src/assets/images/service_outstation_highway_1798110092294.jpg'),
  driverRajesh: asset('src/assets/images/driver_portrait_rajesh_1798110089296.jpg'),
  driverKarthik: asset('src/assets/images/driver_portrait_karthik_1798110088914.jpg'),
  driverAnitha: asset('src/assets/images/driver_portrait_anitha_1798110088492.jpg'),
} as const;
