import { test as base, expect } from "@playwright/test";

export { expect };

// A missing module or broken image must fail the test even if the UI looks ready.
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      if (response.status() >= 400) errors.push(response.status() + " " + response.url());
    });
    page.on("requestfailed", request => errors.push(request.url() + " " + request.failure().errorText));
    page.on("console", message => {
      if (message.type() === "error" && !message.location().url?.endsWith("/favicon.ico")) {
        errors.push(message.text());
      }
    });
    await use(page);
    expect(errors).toEqual([]);
  },
});
