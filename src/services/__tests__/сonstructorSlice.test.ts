import {
  burgerConstructorReducer,
  addBun,
  addIngredient,
  removeIngredient,
  moveIngredient,
  resetConstructor,
  orderBurger
} from '../slices/constructorSlice';

import { TIngredient } from '@utils-types';

type State = ReturnType<typeof burgerConstructorReducer>;

const mockBun: TIngredient = {
  _id: 'bun-1',
  name: 'Краторная булка N-200i',
  type: 'bun',
  proteins: 80,
  fat: 24,
  carbohydrates: 20,
  calories: 420,
  price: 1255,
  image: 'https://code.s3.yandex.net/react/code/bun-02.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/bun-02-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/bun-02-large.png'
};

const mockIngredient: TIngredient = {
  _id: 'ing-1',
  name: 'Биокотлета из марсианской Магнолии',
  type: 'main',
  proteins: 420,
  fat: 142,
  carbohydrates: 142,
  calories: 4242,
  price: 424,
  image: 'https://code.s3.yandex.net/react/code/meat-01.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/meat-01-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/meat-01-large.png'
};

const initialState: State = {
  bun: null,
  ingredients: [],
  orderRequest: false,
  orderModalData: null
};

describe('Редьюсер burgerConstructorSlice', () => {
  test('Возвращает начальное состояние при неизвестном экшене и undefined состоянии', () => {
    const result = burgerConstructorReducer(undefined, {
      type: 'UNKNOWN_ACTION'
    });
    expect(result).toEqual(initialState);
  });

  test('Добавляет булку через addBun', () => {
    const state = burgerConstructorReducer(initialState, addBun(mockBun));
    expect(state.bun).toEqual(mockBun);
  });

  test('Добавляет начинку через addIngredient и генерирует уникальный id (prepare)', () => {
    const state = burgerConstructorReducer(
      initialState,
      addIngredient(mockIngredient)
    );

    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0].name).toBe(mockIngredient.name);
    expect(state.ingredients[0].id).toBeDefined();
    expect(typeof state.ingredients[0].id).toBe('string');
  });

  test('Удаляет начинку по индексу через removeIngredient', () => {
    const prevState: State = {
      ...initialState,
      ingredients: [
        { ...mockIngredient, id: 'id-1' },
        { ...mockIngredient, id: 'id-2' }
      ] as any
    };

    const state = burgerConstructorReducer(prevState, removeIngredient(0));

    expect(state.ingredients).toHaveLength(1);
    expect((state.ingredients[0] as any).id).toBe('id-2');
  });

  test('Перемещает начинку через moveIngredient', () => {
    const prevState: State = {
      ...initialState,
      ingredients: [
        { ...mockIngredient, id: 'id-1', name: 'Первый' },
        { ...mockIngredient, id: 'id-2', name: 'Второй' }
      ] as any
    };

    const state = burgerConstructorReducer(
      prevState,
      moveIngredient({ from: 1, to: 0 })
    );

    expect((state.ingredients[0] as any).name).toBe('Второй');
    expect((state.ingredients[1] as any).name).toBe('Первый');
  });

  test('Очищает конструктор через resetConstructor', () => {
    const prevState: State = {
      ...initialState,
      bun: mockBun,
      ingredients: [{ ...mockIngredient, id: 'id-1' }] as any,
      orderModalData: { number: 12345, name: 'Test' } as any
    };

    const state = burgerConstructorReducer(prevState, resetConstructor());

    expect(state.bun).toBeNull();
    expect(state.ingredients).toEqual([]);
    expect(state.orderModalData).toBeNull();
  });

  test('Обрабатывает pending-состояние orderBurger', () => {
    const state = burgerConstructorReducer(initialState, {
      type: orderBurger.pending.type
    });
    expect(state.orderRequest).toBe(true);
  });

  test('Обрабатывает fulfilled-состояние orderBurger', () => {
    const prevState: State = {
      ...initialState,
      bun: mockBun,
      ingredients: [{ ...mockIngredient, id: 'id-1' }] as any,
      orderRequest: true
    };

    const mockOrderPayload = {
      order: { number: 12345, name: 'Флюоресцентный бургер' }
    };

    const state = burgerConstructorReducer(prevState, {
      type: orderBurger.fulfilled.type,
      payload: mockOrderPayload
    });

    expect(state.orderRequest).toBe(false);
    expect(state.orderModalData).toEqual(mockOrderPayload.order);
    expect(state.bun).toBeNull();
    expect(state.ingredients).toEqual([]);
  });

  test('Обрабатывает rejected-состояние orderBurger', () => {
    const prevState: State = {
      ...initialState,
      orderRequest: true
    };

    const state = burgerConstructorReducer(prevState, {
      type: orderBurger.rejected.type
    });

    expect(state.orderRequest).toBe(false);
  });
});
