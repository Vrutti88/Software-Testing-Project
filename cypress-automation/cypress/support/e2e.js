// Support file loaded before every Cypress spec file
import "./commands";

// Optional demo slow-motion delay (ms) configured via cypress.config.js env.slowMoDelayMs
// Set --env slowMoDelayMs=0 for fast headless CI runs.
const delayMs = Number(Cypress.env("slowMoDelayMs") || 0);

if (delayMs > 0) {
  for (const commandName of ["visit", "click", "clear", "type", "select"]) {
    Cypress.Commands.overwrite(commandName, (originalFn, ...args) => {
      return originalFn(...args).then((subject) => {
        return Cypress.Promise.delay(delayMs).then(() => subject);
      });
    });
  }
}
