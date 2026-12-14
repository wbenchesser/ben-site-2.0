import { fireEvent, render, screen } from '@testing-library/react';
import ChristmasPage from './ChristmasPage';

function pointer(target, type, clientY) {
  const event = new MouseEvent(type, { bubbles: true, clientX: 100, clientY });
  Object.defineProperties(event, {
    isPrimary: { value: true },
    pointerId: { value: 1 },
  });
  fireEvent(target, event);
}

function renderPackage() {
  render(<ChristmasPage />);
  const seam = screen.getByRole('button', { name: 'Open Christmas package' });
  seam.getBoundingClientRect = () => ({ top: 100, height: 200 });
  seam.setPointerCapture = jest.fn();
  return seam;
}

test('a completed swipe opens the package when the pointer is released', () => {
  const seam = renderPackage();
  pointer(seam, 'pointerdown', 120);
  pointer(seam, 'pointermove', 270);
  expect(screen.queryByRole('heading')).toBeNull();
  pointer(seam, 'pointerup', 270);
  expect(screen.getByRole('heading', { name: "Band Called Sandwich Presents: Season's Eatings" })).toBeInTheDocument();
});

test('an interrupted gesture leaves the package closed', () => {
  const seam = renderPackage();
  pointer(seam, 'pointerdown', 120);
  pointer(seam, 'pointermove', 270);
  pointer(seam, 'pointercancel', 270);
  pointer(seam, 'pointerup', 270);
  expect(seam).toBeInTheDocument();
  expect(screen.queryByRole('heading')).toBeNull();
});
