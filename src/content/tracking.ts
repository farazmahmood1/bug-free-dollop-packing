/** The steps an order goes through, as customers see them on /track-order. Move an order on from the admin page, which shows the "staff" name. */
export const stages = [
  { id: "artwork", staff: "Check artwork", name: "Checking your artwork", text: "We have your payment and are checking your size and artwork. We will contact you if something is missing." },
  { id: "proof", staff: "Waiting for approval", name: "Waiting for your approval", text: "We have sent you a proof. Check it and tell us if it is right. We print after you approve it." },
  { id: "printing", staff: "Printing", name: "Printing", text: "You approved the proof and your order is being made." },
  { id: "sent", staff: "On its way", name: "On its way", text: "Your order has left us and is with the courier." },
  { id: "delivered", staff: "Delivered", name: "Delivered", text: "Your order has been delivered. If anything is wrong, tell us within 5 days." },
] as const;

export type StageId = (typeof stages)[number]["id"];
