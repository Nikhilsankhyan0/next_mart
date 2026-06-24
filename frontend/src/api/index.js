/**
 * NexMart API — Central export
 * Use this single import in all pages:
 *   import { authApi, productsApi, cartApi, ordersApi,
 *            recommendApi, analyticsApi } from "../api";
 */
export { default as apiClient }                from "./client";
export { authApi, sellerAuthApi }              from "./auth";
export { productsApi, cartApi, ordersApi }     from "./products";
export { recommendApi, getSessionId }          from "./recommendations";
export { analyticsApi }                        from "./analytics";
