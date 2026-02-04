import { renderHook, act } from '@testing-library/react';
import useLocalStorage from '../hooks/useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('reads default value when no stored data', () => {
    const { result } = renderHook(() => useLocalStorage('demo', 'value'));
    expect(result.current[0]).toBe('value');
  });

  it('writes value to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('demo', 'value'));
    act(() => {
      result.current[1]('next');
    });
    expect(window.localStorage.getItem('demo')).toBe('"next"');
  });
});
