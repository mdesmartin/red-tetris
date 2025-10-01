import '@testing-library/jest-dom'; // modern way

declare global {
  namespace jest {
    interface Matchers<R> {
      toBeInTheDocument(): R;
      // optionally add other matchers here
    }
  }
}
