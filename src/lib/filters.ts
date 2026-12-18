import type { Vehicle } from '../data/vehicles';

// Data attributes the inventory page's filters read on each vehicle element.
export const filterAttrs = (v: Vehicle) => ({
  'data-body': v.body,
  'data-make': v.make,
  'data-price': v.price,
  'data-year': v.year,
  'data-miles': v.mileage,
  'data-color': v.colorGroup,
  'data-trans': v.transmissionType,
  'data-drive': v.drivetrain,
  'data-fuel': v.fuel,
  'data-sold': v.status === 'Sold' ? '1' : '0',
  'data-text': `${v.year} ${v.make} ${v.model} ${v.trim} ${v.body} ${v.extColor} ${v.stock} ${v.vin}`.toLowerCase(),
});
