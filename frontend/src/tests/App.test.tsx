import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders recruiter dashboard and add candidate form', () => {
  render(<App />);
  expect(screen.getByText(/dashboard del reclutador/i)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /añadir candidato/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /guardar candidato/i })).toBeInTheDocument();
});
