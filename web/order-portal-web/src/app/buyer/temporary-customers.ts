// TEMPORARY until sign-in is built later in the course.
// The three seeded practice customers (ids match the API's seed data).
// Delete this file when sign-in arrives: the signed-in buyer decides the customer.
export interface TemporaryCustomer {
  id: number;
  name: string;
}

export const TEMPORARY_CUSTOMERS: readonly TemporaryCustomer[] = [
  { id: 1, name: 'Crescent Traders' },
  { id: 2, name: 'Blue Harbor Mart' },
  { id: 3, name: 'Northside Supplies' },
];
