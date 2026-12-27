import '@testing-library/jest-dom/vitest'

// jsdom has no modal dialogs: opening is enough for the tests
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '')
}

// jsdom does no layout: nothing ever resizes
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
