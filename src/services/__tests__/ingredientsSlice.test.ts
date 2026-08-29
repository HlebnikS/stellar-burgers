import {
  ingredientsReducer,
  fetchIngredients
} from '../slices/ingredientsSlice';
import { TIngredient } from '../../utils/types';

type State = ReturnType<typeof ingredientsReducer>;

const mockIngredients: TIngredient[] = [
  {
    _id: '643d69a5c3f7b9001cfa093c',
    name: 'Краторная булка N-200i',
    type: 'bun',
    proteins: 80,
    carbohydrates: 20,
    fat: 24,
    calories: 420,
    price: 1255,
    image: 'https://code.s3.yandex.net/react/code/bun-02.png',
    image_mobile: 'https://code.s3.yandex.net/react/code/bun-02-mobile.png',
    image_large: 'https://code.s3.yandex.net/react/code/bun-02-large.png'
  },
  {
    _id: '643d69a5c3f7b9001cfa093e',
    name: 'Биокотлета из марсианской Магнолии',
    type: 'main',
    proteins: 420,
    carbohydrates: 142,
    fat: 142,
    calories: 4242,
    price: 424,
    image: 'https://code.s3.yandex.net/react/code/meat-01.png',
    image_mobile: 'https://code.s3.yandex.net/react/code/meat-01-mobile.png',
    image_large: 'https://code.s3.yandex.net/react/code/meat-01-large.png'
  }
];

const initialState: State = {
  ingredients: [],
  isLoading: false,
  error: null
};

describe('Редьюсер ingredientsSlice', () => {
  test('Возвращает начальное состояние при неизвестном экшене и undefined состоянии', () => {
    const result = ingredientsReducer(undefined, { type: 'UNKNOWN' });
    expect(result).toEqual(initialState);
  });

  test('Обрабатывает pending-состояние fetchIngredients', () => {
    const state = ingredientsReducer(initialState, {
      type: fetchIngredients.pending.type
    });
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.ingredients).toEqual([]);
  });

  test('Обрабатывает fulfilled-состояние fetchIngredients', () => {
    const state = ingredientsReducer(initialState, {
      type: fetchIngredients.fulfilled.type,
      payload: mockIngredients
    });
    expect(state.isLoading).toBe(false);
    expect(state.ingredients).toEqual(mockIngredients);
    expect(state.error).toBeNull();
  });

  test('Обрабатывает rejected-состояние fetchIngredients', () => {
    const state = ingredientsReducer(initialState, {
      type: fetchIngredients.rejected.type,
      error: { message: 'Ошибка сети', name: 'Error' }
    });
    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('Ошибка сети');
    expect(state.ingredients).toEqual([]);
  });
});
