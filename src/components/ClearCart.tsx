"use client";

import { useEffect } from "react";
import { clearAfter } from "@/lib/cart";

export function ClearCart({ order }: { order: string }) {
  useEffect(() => clearAfter(order), [order]);
  return null;
}
