import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { configureInternal } from '@testing-library/react-native/build/config';
import { StyleSheet } from 'react-native';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

jest.mock('@/lib/api');

// The react-native mock lacks `Switch` and `StyleSheet.flatten`, which RNTL's
// host-component detection and some components need. Configure both manually.
configureInternal({
  hostComponentNames: {
    text: 'span',
    textInput: 'input',
    image: 'img',
    switch: 'div',
    scrollView: 'div',
    modal: 'div',
  },
});
if (typeof StyleSheet.flatten !== 'function') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (StyleSheet as any).flatten = (styles: any) => styles;
}

import { api } from '@/lib/api';
import MerchantMenuScreen from './index';

const renderOpts = { detectHostComponentNames: false };

const makeWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: 0 },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

const mockCategories = [
  {
    id: 'cat-1',
    restaurantId: 'restaurant-1',
    name: 'Starters',
    description: '',
    sortOrder: 1,
    isAvailable: true,
  },
  {
    id: 'cat-2',
    restaurantId: 'restaurant-1',
    name: 'Mains',
    description: '',
    sortOrder: 2,
    isAvailable: true,
  },
];

const mockItems = [
  {
    id: 'item-1',
    categoryId: 'cat-1',
    name: 'Spring Rolls',
    description: 'Crispy rolls',
    price: 5.99,
    imageUrl: '',
    isAvailable: true,
    isOutOfStock: false,
    sortOrder: 1,
  },
  {
    id: 'item-2',
    categoryId: 'cat-2',
    name: 'Grilled Chicken',
    description: 'Juicy chicken',
    price: 12.99,
    imageUrl: '',
    isAvailable: false,
    isOutOfStock: true,
    sortOrder: 1,
  },
];

beforeEach(() => {
  jest.clearAllMocks();
  (api.menu.listCategories as jest.Mock).mockResolvedValue({ data: mockCategories });
  (api.menu.listItems as jest.Mock).mockResolvedValue({ data: mockItems });
});

const renderScreen = () =>
  render(<MerchantMenuScreen />, { wrapper: makeWrapper(), ...renderOpts });

describe('MerchantMenuScreen loading/empty states', () => {
  it('shows loading state while queries are pending', () => {
    (api.menu.listCategories as jest.Mock).mockImplementation(() => new Promise(() => {}));
    (api.menu.listItems as jest.Mock).mockImplementation(() => new Promise(() => {}));

    const { queryByText } = renderScreen();
    expect(queryByText('Starters')).toBeNull();
    expect(queryByText('No categories yet. Add your first category.')).toBeNull();
  });

  it('shows empty state when there are no categories or items', async () => {
    (api.menu.listCategories as jest.Mock).mockResolvedValue({ data: [] });
    (api.menu.listItems as jest.Mock).mockResolvedValue({ data: [] });

    const { getByText, queryByText } = renderScreen();
    await waitFor(() =>
      expect(getByText('No categories yet. Add your first category.')).toBeTruthy()
    );
    expect(getByText('No items yet. Add your first item.')).toBeTruthy();
    expect(queryByText('Starters')).toBeNull();
  });

  it('renders categories and items when loaded', async () => {
    const { getAllByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Starters').length).toBeGreaterThan(0));
    await waitFor(() => expect(getAllByText('Mains').length).toBeGreaterThan(0));
    await waitFor(() => expect(getAllByText('Spring Rolls').length).toBeGreaterThan(0));
    await waitFor(() => expect(getAllByText('Grilled Chicken').length).toBeGreaterThan(0));
  });

  it('shows error state when queries fail', async () => {
    (api.menu.listCategories as jest.Mock).mockRejectedValue(new Error('down'));
    (api.menu.listItems as jest.Mock).mockRejectedValue(new Error('down'));

    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Failed to load menu. Please try again.')).toBeTruthy());
  });
});

describe('Category CRUD', () => {
  it('creates a category optimistically and persists on success', async () => {
    const created = { ...mockCategories[0], id: 'cat-new', name: 'Desserts' };
    (api.menu.createCategory as jest.Mock).mockResolvedValue({ data: created });

    const { getByText, getByPlaceholderText, getAllByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Starters').length).toBeGreaterThan(0));

    fireEvent.press(getByText('+ Add Category'));
    fireEvent.changeText(getByPlaceholderText('Category name'), 'Desserts');
    fireEvent.press(getAllByText('Create')[0]);

    await waitFor(() => expect(api.menu.createCategory).toHaveBeenCalled());
    await waitFor(() =>
      expect(api.menu.createCategory).toHaveBeenCalledWith(
        expect.objectContaining({ restaurantId: 'restaurant-1', name: 'Desserts' })
      )
    );
  });

  it('updates a category', async () => {
    (api.menu.updateCategory as jest.Mock).mockResolvedValue({
      data: { ...mockCategories[0], name: 'Starters Updated' },
    });

    const { getByPlaceholderText, getAllByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Starters').length).toBeGreaterThan(0));

    fireEvent.press(getAllByText('Edit')[0]);
    fireEvent.changeText(getByPlaceholderText('Category name'), 'Starters Updated');
    fireEvent.press(getAllByText('Save')[0]);

    await waitFor(() =>
      expect(api.menu.updateCategory).toHaveBeenCalledWith('cat-1', expect.anything())
    );
  });

  it('deletes a category', async () => {
    (api.menu.deleteCategory as jest.Mock).mockResolvedValue({ data: undefined });

    const { getAllByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Starters').length).toBeGreaterThan(0));

    fireEvent.press(getAllByText('Delete')[0]);

    await waitFor(() => expect(api.menu.deleteCategory).toHaveBeenCalledWith('cat-1'));
  });

  it('handles 409 when deleting a category referenced by orders', async () => {
    const err: any = new Error('conflict');
    err.response = { status: 409, data: { message: 'referenced' } };
    (api.menu.deleteCategory as jest.Mock).mockRejectedValue(err);

    const { getByText, getAllByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Starters').length).toBeGreaterThan(0));

    fireEvent.press(getAllByText('Delete')[0]);

    await waitFor(() =>
      expect(
        getByText('Cannot delete this category: it is referenced by existing orders.')
      ).toBeTruthy()
    );
    await waitFor(() => expect(getAllByText('Starters').length).toBeGreaterThan(0));
  });
});

describe('Item CRUD', () => {
  it('creates an item optimistically and persists on success', async () => {
    (api.menu.createItem as jest.Mock).mockResolvedValue({
      data: { ...mockItems[0], id: 'item-new', name: 'New Dish' },
    });

    const { getByText, getByPlaceholderText, getAllByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Spring Rolls').length).toBeGreaterThan(0));

    fireEvent.press(getByText('+ Add Item'));
    fireEvent.changeText(getByPlaceholderText('Item name'), 'New Dish');
    fireEvent.changeText(getByPlaceholderText('Price (e.g. 12.99)'), '9.99');
    fireEvent.press(getAllByText('Create')[1]);

    await waitFor(() => expect(api.menu.createItem).toHaveBeenCalled());
    await waitFor(() =>
      expect(api.menu.createItem).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'New Dish', price: 9.99 })
      )
    );
  });

  it('updates an item', async () => {
    (api.menu.updateItem as jest.Mock).mockResolvedValue({
      data: { ...mockItems[0], price: 9.99 },
    });

    const { getByPlaceholderText, getAllByText, getByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Spring Rolls').length).toBeGreaterThan(0));

    // Item1's Edit button is at index 2 ([cat1, cat2, item1, item2])
    fireEvent.press(getAllByText('Edit')[2]);
    // Only ItemForm shows "Save" when editing an item (CategoryForm shows "Create")
    fireEvent.changeText(getByPlaceholderText('Item name'), 'Spring Rolls Updated');
    fireEvent.press(getByText('Save'));

    await waitFor(() => expect(api.menu.updateItem).toHaveBeenCalled());
  });

  it('deletes an item', async () => {
    (api.menu.deleteItem as jest.Mock).mockResolvedValue({ data: undefined });

    const { getAllByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Spring Rolls').length).toBeGreaterThan(0));

    fireEvent.press(getAllByText('Delete')[2]);

    await waitFor(() => expect(api.menu.deleteItem).toHaveBeenCalledWith('item-1'));
  });

  it('handles 409 when deleting an item referenced by orders', async () => {
    const err: any = new Error('conflict');
    err.response = { status: 409, data: { message: 'referenced' } };
    (api.menu.deleteItem as jest.Mock).mockRejectedValue(err);

    const { getByText, getAllByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Spring Rolls').length).toBeGreaterThan(0));

    fireEvent.press(getAllByText('Delete')[2]);

    await waitFor(() =>
      expect(
        getByText('Cannot delete this item: it is referenced by existing orders.')
      ).toBeTruthy()
    );
    await waitFor(() => expect(getAllByText('Spring Rolls').length).toBeGreaterThan(0));
  });
});

describe('Availability toggle', () => {
  it('toggles item availability to unavailable', async () => {
    (api.menu.setAvailability as jest.Mock).mockResolvedValue({
      data: { ...mockItems[0], isAvailable: false, isOutOfStock: true },
    });

    const { getAllByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Spring Rolls').length).toBeGreaterThan(0));

    // item-1 is available (shows "Hide"), item-2 is unavailable (shows "Publish")
    fireEvent.press(getAllByText('Hide')[0]);

    await waitFor(() => expect(api.menu.setAvailability).toHaveBeenCalledWith('item-1', false));
  });

  it('toggles item availability back to available', async () => {
    (api.menu.setAvailability as jest.Mock).mockResolvedValue({
      data: { ...mockItems[1], isAvailable: true, isOutOfStock: false },
    });

    const { getAllByText } = renderScreen();
    await waitFor(() => expect(getAllByText('Grilled Chicken').length).toBeGreaterThan(0));

    // item-2 is unavailable (shows "Publish")
    fireEvent.press(getAllByText('Publish')[0]);

    await waitFor(() => expect(api.menu.setAvailability).toHaveBeenCalledWith('item-2', true));
  });
});
