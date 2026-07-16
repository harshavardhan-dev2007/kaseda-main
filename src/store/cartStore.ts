import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product, ProductColor } from '@/types';

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  
  // Actions
  addItem: (product: Product, color: ProductColor, size: CartItem['size'], image_url: string) => void;
  removeItem: (productId: string, colorId: string, size: string) => void;
  updateQuantity: (productId: string, colorId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  
  // Computed
  totalItems: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (product, color, size, image_url) => {
        const { items } = get();
        const existingIndex = items.findIndex(
          (item) =>
            item.product.id === product.id &&
            item.color.id === color.id &&
            item.size === size
        );

        if (existingIndex > -1) {
          const newItems = [...items];
          newItems[existingIndex] = {
            ...newItems[existingIndex],
            quantity: newItems[existingIndex].quantity + 1,
          };
          set({ items: newItems });
        } else {
          set({
            items: [...items, { product, color, size, quantity: 1, image_url }],
          });
        }
      },

      removeItem: (productId, colorId, size) => {
        set({
          items: get().items.filter(
            (item) =>
              !(
                item.product.id === productId &&
                item.color.id === colorId &&
                item.size === size
              )
          ),
        });
      },

      updateQuantity: (productId, colorId, size, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId, colorId, size);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.product.id === productId &&
            item.color.id === colorId &&
            item.size === size
              ? { ...item, quantity }
              : item
          ),
        });
      },

      clearCart: () => set({ items: [] }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      totalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      subtotal: () => {
        return get().items.reduce(
          (total, item) => total + item.product.price * item.quantity,
          0
        );
      },
    }),
    {
      name: 'kaseda-cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
