import { fireEvent, render, screen } from '@testing-library/react';
import { Description } from './Description.tsx';

describe('Description', () => {
  it('is plain text where the line fits', () => {
    render(<Description text="A trail of links." />);
    const line = screen.getByText('A trail of links.');
    expect(line).toBeDisabled();
    expect(line).not.toHaveAttribute('aria-expanded');
  });

  it('opens in full on a press where the line is cut, and closes on the next', () => {
    // the test's page lays nothing out, so the element is told its sizes
    const scrollWidth = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(400);
    const clientWidth = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(176);
    const { rerender } = render(<Description text="Rows and columns of comparable records." />);
    rerender(<Description text="Rows and columns of comparable records." />);
    const line = screen.getByRole('button', { name: 'Rows and columns of comparable records.' });
    expect(line).toHaveAttribute('aria-expanded', 'false');
    expect(line).toHaveAttribute('title', 'Rows and columns of comparable records.');
    fireEvent.click(line);
    expect(line).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(line);
    expect(line).toHaveAttribute('aria-expanded', 'false');
    scrollWidth.mockRestore();
    clientWidth.mockRestore();
  });
});
