SELECT
  id,
  serial_no,
  car_name,
  brand,
  model,
  body_type,
  fuel_type,
  transmission_type,
  vehicle_age,
  mileage,
  engine,
  max_power,
  seats,
  km_driven,
  selling_price,
  safety_ratings,
  has_sunroof,
  has_touchscreen,
  has_rear_ac,
  has_6_airbags,
  has_reverse_camera,
  user_reviews
FROM used_cars
ORDER BY serial_no
LIMIT 50;
