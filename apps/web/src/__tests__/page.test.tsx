import { render, screen } from '@testing-library/react';
import LoginPage from '../app/page';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}));

describe('LoginPage', () => {
  it('renders the login form', () => {
    render(<LoginPage />);
    
    // Check if heading exists
    expect(screen.getByText(/RouteSphere Login/i)).toBeInTheDocument();
    
    // Check if email and password inputs exist by their type
    const emailInput = screen.getByRole('textbox');
    expect(emailInput).toBeInTheDocument();
    
    const passwordInput = document.querySelector('input[type="password"]');
    expect(passwordInput).toBeInTheDocument();
  });
});