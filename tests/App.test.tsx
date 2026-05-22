import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '@/app/store';
import App from '@/App';

describe('App shell', () => {
  it('renders nav items', () => {
    render(
      <Provider store={store}>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByText('渲染')).toBeTruthy();
    expect(screen.getByText('着色器')).toBeTruthy();
    expect(screen.getByText('遥测')).toBeTruthy();
    expect(screen.getByText('数据')).toBeTruthy();
    expect(screen.getByText('设置')).toBeTruthy();
  });
});
