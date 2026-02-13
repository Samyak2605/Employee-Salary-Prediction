import { Customer, DeliveryQuantity, EditHistory, DeliveryData } from "../types";
import { format, addDays, subDays } from "date-fns";

// Generate dummy customers
const cities = ["Mumbai", "Delhi", "Bangalore", "Pune", "Hyderabad"];
const societies = [
  "Green Valley",
  "Sunset Heights",
  "Ocean View",
  "Mountain Peak",
  "Riverside",
  "Garden Estate",
  "Luxury Towers",
  "City Center",
];

function generateCustomers(count: number): Customer[] {
  const customers: Customer[] = [];
  for (let i = 1; i <= count; i++) {
    const city = cities[Math.floor(Math.random() * cities.length)];
    const society = societies[Math.floor(Math.random() * societies.length)];
    customers.push({
      id: `cust-${i}`,
      name: `Customer ${i}`,
      customerId: `CUST${String(i).padStart(4, "0")}`,
      societyName: society,
      city: city,
      mobileNumber: `9${Math.floor(Math.random() * 9000000000) + 1000000000}`,
    });
  }
  return customers;
}

// Generate dummy deliveries for the next 7 days
function generateDeliveries(
  customers: Customer[],
  startDate: Date,
  days: number
): DeliveryQuantity[] {
  const deliveries: DeliveryQuantity[] = [];
  const dates: Date[] = [];
  
  for (let i = 0; i < days; i++) {
    dates.push(addDays(startDate, i));
  }

  customers.forEach((customer) => {
    dates.forEach((date) => {
      // 60% chance of having a delivery on any given day
      if (Math.random() > 0.4) {
        // Random quantity between 0.5 and 5.0 liters
        const quantity = Math.round((Math.random() * 4.5 + 0.5) * 2) / 2;
        deliveries.push({
          customerId: customer.id,
          date: format(date, "yyyy-MM-dd"),
          quantity: quantity,
        });
      }
    });
  });

  return deliveries;
}

// Generate dummy edit history
function generateEditHistory(
  customers: Customer[],
  deliveries: DeliveryQuantity[]
): EditHistory[] {
  const history: EditHistory[] = [];
  const roles = ["Admin", "Ops Manager"];
  const users = [
    { userId: "user-1", name: "John Doe", role: "Admin" },
    { userId: "user-2", name: "Jane Smith", role: "Ops Manager" },
    { userId: "user-3", name: "Bob Johnson", role: "Admin" },
  ];

  // Create some edit history for random deliveries
  const editedDeliveries = deliveries
    .filter(() => Math.random() > 0.7)
    .slice(0, 15);

  editedDeliveries.forEach((delivery, index) => {
    const user = users[Math.floor(Math.random() * users.length)];
    const oldQuantity = delivery.quantity;
    const newQuantity = oldQuantity
      ? Math.round((Math.random() * 4.5 + 0.5) * 2) / 2
      : Math.round((Math.random() * 4.5 + 0.5) * 2) / 2;

    history.push({
      id: `edit-${index}`,
      customerId: delivery.customerId,
      date: delivery.date,
      oldQuantity: oldQuantity,
      newQuantity: newQuantity,
      comment: `Updated delivery quantity due to ${["customer request", "inventory adjustment", "schedule change"][Math.floor(Math.random() * 3)]}`,
      editedBy: {
        userId: user.userId,
        role: user.role,
        name: user.name,
      },
      editedAt: new Date(
        Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000
      ).toISOString(),
    });
  });

  return history;
}

export function generateDummyData(
  customerCount: number = 50,
  days: number = 7
): DeliveryData {
  const startDate = new Date();
  const customers = generateCustomers(customerCount);
  const deliveries = generateDeliveries(customers, startDate, days);
  const editHistory = generateEditHistory(customers, deliveries);

  return {
    customers,
    deliveries,
    editHistory,
  };
}


